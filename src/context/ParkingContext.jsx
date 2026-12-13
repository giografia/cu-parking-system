import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SPACES } from "../data/spaces";
import { LOTS } from "../data/lots";
import { TRAFFIC_LOG } from "../data/trafficLog";
import { replayLog } from "../lib/traffic";

const ParkingContext = createContext(null);
const STORAGE_KEY = "cu-bookings";

function loadBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return []; //broken/missing data - start empty
  }
}

export function ParkingProvider({ children }) {
  //runs only on first render
  const [bookings, setBookings] = useState(loadBookings);
  const [log, setLog] = useState(() => {
    const saved = localStorage.getItem("cu-traffic");
    return saved ? JSON.parse(saved) : TRAFFIC_LOG;
  });
  useEffect(() => {
    localStorage.setItem("cu-traffic", JSON.stringify(log));
  }, [log]);

  const { parked, lastEvent } = useMemo(() => replayLog(log), [log]);

  const sortedLog = useMemo(
    () => [...log].sort((a, b) => b.time.localeCompare(a.time)),
    [log],
  );

  function addLogEntry(row) {
    setLog((prev) => [{ id: crypto.randomUUID(), ...row }, ...prev]);
  }
  const [lotId, setLotId] = useState(LOTS[0].id);
  const [selectedId, setSelectedId] = useState(null);

  //save every time bookings change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  //spaces = demo data + our bookings on top
  const spaces = useMemo(() => {
    const myIds = new Set(bookings.map((b) => b.spaceId));
    return SPACES.map((s) =>
      myIds.has(s.id) ? { ...s, status: "booked", mine: true } : s,
    ).map((s) => {
      if (lastEvent[s.id] === "entry")
        return { ...s, status: "occupied", mine: false };
      if (lastEvent[s.id] === "exit")
        return { ...s, status: "free", mine: false };
      return s;
    });
  }, [bookings, lastEvent]);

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
      },
    ]);
  }

  const value = {
    spaces,
    bookings,
    bookSpace,
    lotId,
    setLotId,
    selectedId,
    log: sortedLog,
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
  if (!ctx) throw new Error("Something wrong with useParking");
  return ctx;
}
