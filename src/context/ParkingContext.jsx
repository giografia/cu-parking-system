import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SPACES } from "../data/spaces";
import { LOTS } from "../data/lots";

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
  const [lotId, setLotId] = useState(LOTS[0].id);

  //save every time bookings change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  //spaces = demo data + our bookings on top
  const spaces = useMemo(() => {
    const myIds = new Set(bookings.map((b) => b.spaceId));
    return SPACES.map((s) =>
      myIds.has(s.id) ? { ...s, status: "booked", mine: true } : s,
    );
  }, [bookings]);

  function bookSpace({ spaceId, from, to }) {
    setBookings((prev) => [
      ...prev,
      { id: crypto.randomUUID(), spaceId, from, to, createdAt: Date.now() },
    ]);
  }

  const value = { spaces, bookings, bookSpace, lotId, setLotId };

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
