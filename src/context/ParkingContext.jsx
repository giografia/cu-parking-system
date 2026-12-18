import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SPACES } from "../data/spaces";
import { LOTS } from "../data/lots";
import { TRAFFIC_LOG } from "../data/trafficLog";
import { replayLog, nowTime } from "../lib/traffic";
import { timeToMinutes } from "../lib/tariff";
import { useAuth } from "./AuthContext";

const ParkingContext = createContext(null);

const BOOKINGS_KEY = "cu-bookings";
const TRAFFIC_KEY = "cu-traffic";

//read JSON from localStorage, or use the fallback if missing/broken
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

//active = made today and not finished yet
function isActive(booking, now) {
  const today =
    new Date(booking.createdAt).toDateString() === new Date().toDateString();
  return today && timeToMinutes(booking.to) > timeToMinutes(now);
}

export function ParkingProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [bookings, setBookings] = useState(() => load(BOOKINGS_KEY, []));
  const [log, setLog] = useState(() => load(TRAFFIC_KEY, TRAFFIC_LOG));
  const [lotId, setLotId] = useState(LOTS[0].id);
  const [selectedId, setSelectedId] = useState(null);
  const [now, setNow] = useState(nowTime); //"HH:MM"
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const openBookings = () => setBookingsOpen(true);
  const closeBookings = () => setBookingsOpen(false);

  //save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(TRAFFIC_KEY, JSON.stringify(log));
  }, [log]);

  //tick every 30s so bookings expire on their own
  useEffect(() => {
    const id = setInterval(() => setNow(nowTime()), 30_000);
    return () => clearInterval(id);
  }, []);

  //BOOKINGS
  //everyones active bookings (map + gate need all of them)
  const activeBookings = useMemo(
    () => bookings.filter((b) => isActive(b, now)),
    [bookings, now],
  );

  //only the logged in users bookings (guest -> none)
  const myBookings = useMemo(
    () => (userId ? bookings.filter((b) => b.userId === userId) : []),
    [bookings, userId],
  );

  const myActiveBookings = useMemo(
    () => myBookings.filter((b) => isActive(b, now)),
    [myBookings, now],
  );

  //TRAFFIC
  const { parked, lastEvent } = useMemo(() => replayLog(log), [log]);

  //newest first
  const sortedLog = useMemo(
    () => [...log].sort((a, b) => b.time.localeCompare(a.time)),
    [log],
  );

  // SPACES
  //demo data -> active bookings on top -> traffic log on top of that
  const spaces = useMemo(() => {
    const bookingBySpace = new Map(activeBookings.map((b) => [b.spaceId, b]));
    return SPACES.map((s) => {
      if (lastEvent[s.id] === "entry")
        return { ...s, status: "occupied", mine: false };
      if (lastEvent[s.id] === "exit")
        return { ...s, status: "free", mine: false };
      const booking = bookingBySpace.get(s.id);
      if (booking)
        return {
          ...s,
          status: "booked",
          mine: userId !== null && booking.userId === userId,
        };
      return s;
    });
  }, [activeBookings, lastEvent, userId]);

  function bookSpace({ spaceId, from, to, plate }) {
    setBookings((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        spaceId,
        from,
        to,
        plate,
        createdAt: Date.now(),
        userId,
      },
    ]);
  }

  function addLogEntry(row) {
    setLog((prev) => [{ id: crypto.randomUUID(), ...row }, ...prev]);
  }

  //used by the search: open the spaces lot, and select it if its free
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
    bookingsOpen,
    openBookings,
    closeBookings,
    // traffic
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
