import history from "../data/history.json";
import { timeToMinutes } from "./tariff";
import { normalizePlate } from "./plates";

export const RELEASE_AT = 0.8; //release when P(no show) ≥ 80%
const M = 5; //smoothing strength (see priorNoShow)

export function dayType(date) {
  const d = new Date(`${date}T00:00`).getDay();
  return d === 0 || d === 6 ? "weekend" : "weekday";
}

// bookedAt can be a full timestamp ("2026-12-14T18:30…") or just "HH:MM"
function toDate(date, value) {
  return value.includes("T") ? new Date(value) : new Date(`${date}T${value}`);
}

export function leadBucket({ date, from, bookedAt }) {
  if (!bookedAt) return "short";
  const minutes = (toDate(date, from) - toDate(date, bookedAt)) / 60000;
  if (minutes < 120) return "short"; //booked < 2 h ahead
  if (minutes < 24 * 60) return "medium"; // < 1 day ahead
  return "long";
}

function driverBucket(total, noShow) {
  if (total === 0) return "new";
  const rate = noShow / total;
  if (rate < 0.1) return "reliable";
  if (rate < 0.3) return "mixed";
  return "unreliable";
}

const cellKey = ({ rain, day, lead, driver }) =>
  `${rain ? "rain" : "dry"}|${day}|${lead}|${driver}`;

const rainByDate = new Map(history.days.map((d) => [d.date, d.rain]));
const entryByBooking = new Map(
  history.visits.filter((v) => v.bookingId).map((v) => [v.bookingId, v.entry]),
);

//each plates record: how many bookings, how many no-shows
const plateStats = new Map();
for (const b of history.bookings) {
  const key = normalizePlate(b.plate);
  const s = plateStats.get(key) ?? { total: 0, noShow: 0 };
  s.total++;
  if (!entryByBooking.has(b.id)) s.noShow++;
  plateStats.set(key, s);
}

// skipSelf: while learning, a booking must not count towards its own record
function driverFor(plate, skipSelf = null) {
  const s = plateStats.get(normalizePlate(plate)) ?? { total: 0, noShow: 0 };
  if (!skipSelf) return driverBucket(s.total, s.noShow);
  return driverBucket(s.total - 1, s.noShow - (skipSelf.noShow ? 1 : 0));
}

const cpt = {}; // conditional probability table: cellKey -> { noShow, total }
const lates = { rain: [], dry: [] }; // arrival delays (min) of drivers who came
let allNoShow = 0;

for (const b of history.bookings) {
  const rain = rainByDate.get(b.date) ?? false;
  const noShow = !entryByBooking.has(b.id);
  const key = cellKey({
    rain,
    day: dayType(b.date),
    lead: leadBucket(b),
    driver: driverFor(b.plate, { noShow }),
  });
  const cell = (cpt[key] ??= { noShow: 0, total: 0 });
  cell.total++;
  if (noShow) {
    cell.noShow++;
    allNoShow++;
  } else {
    const delay =
      timeToMinutes(entryByBooking.get(b.id)) - timeToMinutes(b.from);
    lates[rain ? "rain" : "dry"].push(delay);
  }
}

const BASE = allNoShow / history.bookings.length; // overall no-show rate

//Inference

// P(NoShow | rain, day, lead, driver), smoothed towards the overall rate,
// so a table cell with few or no bookings doesn't give 0% or 100%
export function priorNoShow({ rain, date, from, bookedAt, plate }) {
  const cell = cpt[
    cellKey({
      rain,
      day: dayType(date),
      lead: leadBucket({ date, from, bookedAt }),
      driver: driverFor(plate),
    })
  ] ?? { noShow: 0, total: 0 };
  return (cell.noShow + M * BASE) / (cell.total + M);
}

// P(late > t | driver shows), from real delays (Laplace smoothing +1/+2)
export function pLateOver(t, rain) {
  const list = lates[rain ? "rain" : "dry"];
  const over = list.filter((d) => d > t).length;
  return (over + 1) / (list.length + 2);
}

// Bayes' rule: the driver is still not here after `minutesLate` minutes
export function noShowRisk(booking, minutesLate, rain) {
  const prior = priorNoShow({
    ...booking,
    rain,
    bookedAt: booking.bookedAt ?? booking.createdAt,
  });
  if (minutesLate <= 0) return { prior, risk: prior };
  const stillLate = pLateOver(minutesLate, rain);
  const risk = prior / (prior + (1 - prior) * stillLate);
  return { prior, risk, stillLate };
}

export const UNCERTAINTY_STATS = {
  bookings: history.bookings.length,
  noShowRate: BASE,
  cells: Object.keys(cpt).length,
};
