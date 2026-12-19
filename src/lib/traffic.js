import { timeToMinutes } from "./tariff";
import { OPEN_HOUR, CLOSE_HOUR } from "../data/tariffs";

export const ON_TIME_WINDOW = 10; //minutes

export function nowTime() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function isOpenAt(time) {
  const m = timeToMinutes(time);
  return m >= OPEN_HOUR * 60 && m <= CLOSE_HOUR * 60;
}

export function arrivalNote(bookings, spaceId, time, plate) {
  const arrival = timeToMinutes(time);
  const byPlate = bookings.filter((b) => b.plate === plate);
  const candidates =
    byPlate.length > 0
      ? byPlate
      : bookings.filter((b) => b.spaceId === spaceId);
  if (candidates.length === 0) return { type: "walkIn" };

  const diff = candidates
    .map((b) => arrival - timeToMinutes(b.from))
    .reduce((best, d) => (Math.abs(d) < Math.abs(best) ? d : best));

  if (Math.abs(diff) <= ON_TIME_WINDOW) return { type: "onTime" };
  return diff < 0
    ? { type: "early", minutes: -diff }
    : { type: "late", minutes: diff };
}

export function replayLog(log) {
  const parked = {};
  const lastEvent = {};
  [...log].reverse().forEach((row) => {
    if (row.note?.type === "denied" || row.event === "released") return; //never got in
    if (!row.spaceId) return; // fake rows have no space
    lastEvent[row.spaceId] = row.event;
    if (row.event === "entry") {
      parked[row.plate] = { spaceId: row.spaceId, time: row.time };
    } else {
      delete parked[row.plate];
    }
  });
  return { parked, lastEvent };
}
