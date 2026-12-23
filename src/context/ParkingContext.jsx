import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import { SPACES } from "../data/spaces";
import { LOTS } from "../data/lots";
import { TRAFFIC_LOG } from "../data/trafficLog";
import { replayLog, nowTime } from "../lib/traffic";
import { timeToMinutes } from "../lib/tariff";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";
import { normalizePlate } from "../lib/plates";

const ParkingContext = createContext(null);

//local date as "YYYY-MM-DD" (same format as Postgres dates)
const todayStr = () => new Date().toLocaleDateString("en-CA");

//active = today and not finished yet
function isActive(booking, now) {
  return (
    booking.date === todayStr() &&
    !booking.leftAt &&
    timeToMinutes(booking.to) > timeToMinutes(now)
  );
}

//database rows (snake_case) -> app objects (camelCase, from/to)
const toBooking = (r) => ({
  id: r.id,
  spaceId: r.space_id,
  from: r.start_time,
  to: r.end_time,
  date: r.booking_date,
  plate: r.plate, //missing in booked_slots (no plates there)
  userId: r.user_id, //missing in booked_slots
  createdAt: r.created_at,
  leftAt: r.left_at, //"HH:MM" once the car has left
});

const toLogRow = (r) => ({
  id: r.id,
  plate: r.plate,
  spaceId: r.space_id,
  event: r.event,
  time: r.time,
  note: r.note,
  createdAt: r.created_at,
});

//last entry/exit per space, from the public space_events view
//(released rows are only a record — the booking is gone, so they don't change the map)
function lastEventBySpace(events) {
  const last = {};
  events
    .filter((e) => e.event !== "released")
    // .sort(
    //   (a, b) =>
    //     a.time.localeCompare(b.time) ||
    //     (a.createdAt ?? "").localeCompare(b.createdAt ?? ""),
    // ) sorts by TIME when done by camera
    .sort((a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? "")) // sorts by latest typed for demo
    .forEach((e) => {
      last[e.spaceId] = e.event;
    });
  return last;
}

export function ParkingProvider({ children }) {
  const { user, isAdmin } = useAuth();
  const userId = user?.id ?? null;

  const [slots, setSlots] = useState([]); //everyone's bookings today, no plates
  const [bookings, setBookings] = useState([]); //own bookings (admin: all, with plates)
  const [events, setEvents] = useState([]); //everyone's entries/exits today, no plates
  const [dbLog, setDbLog] = useState([]); //admin: today's log; user: rows of own plates
  const [lotId, setLotId] = useState(LOTS[0].id);
  const [selectedId, setSelectedId] = useState(null);
  const [now, setNow] = useState(nowTime); //"HH:MM"
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const channelRef = useRef(null); //channel to tell other browsers about changes
  const openBookings = () => setBookingsOpen(true);
  const closeBookings = () => setBookingsOpen(false);

  //LOAD from Supabase (again whenever login/role changes)
  useEffect(() => {
    let ignore = false; //skip results of an outdated load

    async function load() {
      let logQuery = supabase.from("traffic_log").select("*");
      if (isAdmin) logQuery = logQuery.eq("log_date", todayStr()); //admin: today's full log

      const [slotsRes, eventsRes, bookingsRes, logRes] = await Promise.all([
        supabase.from("booked_slots").select("*"),
        supabase.from("space_events").select("*"),
        userId ? supabase.from("bookings").select("*") : { data: [] },
        userId
          ? logQuery.order("created_at", { ascending: false }) //replayLog needs newest first
          : { data: [] },
      ]);
      if (ignore) return;

      [slotsRes, eventsRes, bookingsRes, logRes].forEach(
        (res) => res.error && console.error(res.error),
      );

      setSlots((slotsRes.data ?? []).map(toBooking));
      setEvents(
        (eventsRes.data ?? []).map((e) => ({
          spaceId: e.space_id,
          event: e.event,
          time: e.time,
          createdAt: e.created_at,
        })),
      );
      setBookings((bookingsRes.data ?? []).map(toBooking));
      setDbLog((logRes.data ?? []).map(toLogRow));
    }

    load();

    //REALTIME: when another browser saves something, reload
    const channel = supabase
      .channel("parking")
      .on("broadcast", { event: "changed" }, () => load())
      .subscribe();
    channelRef.current = channel;

    return () => {
      ignore = true;
      supabase.removeChannel(channel);
    };
  }, [userId, isAdmin]);

  //tick every 30s so bookings expire on their own
  useEffect(() => {
    const id = setInterval(() => setNow(nowTime()), 30_000);
    return () => clearInterval(id);
  }, []);

  //BOOKINGS
  //admin has everything (with plates); others only have the public slots
  const activeBookings = useMemo(
    () => (isAdmin ? bookings : slots).filter((b) => isActive(b, now)),
    [isAdmin, bookings, slots, now],
  );

  //what the gate checks: today's bookings whose car hasn't left yet
  const gateBookings = useMemo(
    () => bookings.filter((b) => b.date === todayStr() && !b.leftAt),
    [bookings],
  );

  //only the logged in user's bookings (guest -> none)
  const myBookings = useMemo(
    () => (userId ? bookings.filter((b) => b.userId === userId) : []),
    [bookings, userId],
  );

  const myActiveBookings = useMemo(
    () => myBookings.filter((b) => isActive(b, now)),
    [myBookings, now],
  );

  //does this plate already have one of MY bookings overlapping from-to?
  function plateHasOverlap(plate, from, to) {
    const p = normalizePlate(plate);
    return myActiveBookings.some(
      (b) =>
        normalizePlate(b.plate) === p &&
        timeToMinutes(b.from) < timeToMinutes(to) &&
        timeToMinutes(from) < timeToMinutes(b.to),
    );
  }

  //TRAFFIC
  //demo rows (client only) + database rows
  const log = useMemo(() => [...dbLog, ...TRAFFIC_LOG], [dbLog]);

  //parked cars need plates -> only meaningful for admin (gate form)
  const { parked } = useMemo(() => replayLog(log), [log]);

  //map status comes from the public view, so it works for everyone
  const lastEvent = useMemo(() => lastEventBySpace(events), [events]);

  //newest first
  const sortedLog = useMemo(
    () => [...log].sort((a, b) => b.time.localeCompare(a.time)),
    [log],
  );

  //SPACES
  //demo data -> active bookings on top -> traffic on top of that
  const spaces = useMemo(() => {
    const booked = new Set(activeBookings.map((b) => b.spaceId));
    const mine = new Set(myActiveBookings.map((b) => b.spaceId));
    return SPACES.map((base) => {
      const s = { ...base, vip: base.status === "vip" }; //stays true while it's booked
      if (lastEvent[s.id] === "entry")
        return { ...s, status: "occupied", mine: false };
      //bookable: we know the booked times, so the rest of the day can be booked
      if (booked.has(s.id))
        return {
          ...s,
          status: "booked",
          mine: mine.has(s.id),
          bookable: true,
        };
      if (lastEvent[s.id] === "exit")
        return { ...s, status: s.vip ? "vip" : "free", mine: false };
      return s;
    });
  }, [activeBookings, lastEvent, myActiveBookings]);

  //tell other open browsers to reload (the sender doesn't get its own message)
  function notify() {
    channelRef.current?.send({
      type: "broadcast",
      event: "changed",
      payload: {},
    });
  }
  //WRITES
  async function bookSpace({ spaceId, from, to, plate }) {
    const { data, error } = await supabase
      .from("bookings")
      .insert({ space_id: spaceId, start_time: from, end_time: to, plate })
      .select()
      .single();
    if (error) return console.error(error);

    const booking = toBooking(data);
    setBookings((prev) => [...prev, booking]);
    setSlots((prev) => [...prev, booking]);
    notify();
  }

  async function addLogEntry(row) {
    const { data, error } = await supabase
      .from("traffic_log")
      .insert({
        plate: row.plate,
        space_id: row.spaceId,
        event: row.event,
        time: row.time,
        note: row.note,
      })
      .select()
      .single();
    if (error) return console.error(error);

    const entry = toLogRow(data);
    setDbLog((prev) => [entry, ...prev]);
    //denied cars never reach a space, and released rows are only a record,
    //so neither changes the map
    if (
      entry.spaceId &&
      entry.note?.type !== "denied" &&
      entry.event !== "released"
    ) {
      setEvents((prev) => [...prev, entry]);
    }
    notify();
  }

  async function cancelBooking(id) {
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (error) return console.error(error);

    setBookings((prev) => prev.filter((b) => b.id !== id));
    setSlots((prev) => prev.filter((b) => b.id !== id));
    notify();
  }

  //the car left: close its booking, so the space is free for others
  async function endBooking(id, time) {
    const { error } = await supabase
      .from("bookings")
      .update({ left_at: time })
      .eq("id", id);
    if (error) return console.error(error);

    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, leftAt: time } : b)),
    );
    setSlots((prev) => prev.filter((b) => b.id !== id));
    notify();
  }

  //the booked space is still taken: the gate moves the booking to another one
  async function moveBooking(id, spaceId) {
    const { error } = await supabase
      .from("bookings")
      .update({ space_id: spaceId })
      .eq("id", id);
    if (error) return console.error(error);

    const move = (list) =>
      list.map((b) => (b.id === id ? { ...b, spaceId } : b));
    setBookings(move);
    setSlots(move);
    notify();
  }

  //used by the search: open the space's lot, and select it if it's free
  function focusSpace(space) {
    setLotId(space.lotId);
    setSelectedId(space.status === "free" ? space.id : null);
  }

  const value = {
    //spaces & selection
    spaces,
    lotId,
    setLotId,
    selectedId,
    setSelectedId,
    focusSpace,
    //bookings
    bookings,
    activeBookings,
    myBookings,
    myActiveBookings,
    bookSpace,
    cancelBooking,
    gateBookings,
    endBooking,
    moveBooking,
    bookingsOpen,
    openBookings,
    closeBookings,
    plateHasOverlap,
    //traffic
    log: sortedLog,
    now,
    parked,
    addLogEntry,
  };

  return (
    <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useParking() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error("useParking must be used inside ParkingProvider");
  return ctx;
}
