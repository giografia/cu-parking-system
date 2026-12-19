// Synthetic parking history for the AI features (Uncertainty + ML).
// Run: npm run gen:history  → writes src/data/history.json
// All data is SYNTHETIC (seeded, reproducible).
import { writeFileSync } from "node:fs";
import { SPACES } from "../src/data/spaces.js";
import { VIP_PLATES } from "../src/data/vipPlates.js";

// ---------- settings ----------
const SEED = 2026;
const DAYS = 60;
const END_DATE = "2026-12-18"; // last generated day (fixed, so output never changes)
const DRIVERS = 340;
const OPEN = 8 * 60; // 08:00 in minutes
const CLOSE = 23 * 60; // 23:00
const DAY_MS = 24 * 60 * 60 * 1000;

// Sun..Sat — how busy each weekday is
const DAY_LOAD = [0.2, 1, 1, 1, 0.95, 0.85, 0.45];

// Rain: more people drive, they arrive later and skip more bookings
const RAIN_CHANCE = 0.25;
const RAIN_LOAD = 1.1;
const RAIN_LATE = 8; // extra minutes late on average
const RAIN_NO_SHOW = 1.3; // no-show chance multiplier

// Hidden driver habits (not exported — the AI must discover them)
const TYPES = {
  punctual: { share: 0.45, lateMean: -6, lateSd: 6, noShow: 0.03 },
  regular: { share: 0.35, lateMean: 4, lateSd: 12, noShow: 0.08 },
  chronic: { share: 0.2, lateMean: 22, lateSd: 18, noShow: 0.18 },
};

// Rush hours: when each kind of driver arrives and how long they stay
const SHIFTS = {
  morning: { share: 0.45, mean: 9 * 60, sd: 35, stay: 240, staySd: 60 },
  midday: { share: 0.3, mean: 13 * 60, sd: 50, stay: 180, staySd: 60 },
  evening: { share: 0.25, mean: 18 * 60 + 30, sd: 40, stay: 150, staySd: 40 },
};

const LOT_IDS = [...new Set(SPACES.map((s) => s.lotId))];
const LOT_PREF = { A: 3, B: 2, C: 1 }; // A is the most popular

// ---------- seeded random ----------
function mulberry32(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(SEED);
const chance = (p) => rand() < p;
const between = (min, max) => min + rand() * (max - min);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

function normal(mean = 0, sd = 1) {
  const u = 1 - rand();
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function weightedPick(items, weightOf) {
  const total = items.reduce((sum, it) => sum + weightOf(it), 0);
  let r = rand() * total;
  for (const it of items) {
    r -= weightOf(it);
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- time helpers ----------
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const roundTo = (min, step) => Math.round(min / step) * step;
const pad = (n) => String(n).padStart(2, "0");
const toTime = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
const toDate = (ms) => new Date(ms).toISOString().slice(0, 10);

// ---------- drivers ----------
const LETTERS = [..."ABCDEFGHIJKLMNOPRSTUVXZ"];
const usedPlates = new Set(VIP_PLATES);

function randomPlate() {
  let p;
  do {
    const l = () => pick(LETTERS);
    p = `${l()}${l()}-${Math.floor(between(100, 1000))}-${l()}${l()}`;
  } while (usedPlates.has(p));
  usedPlates.add(p);
  return p;
}

function makeDriver(plate, vip) {
  const type = weightedPick(Object.keys(TYPES), (k) => TYPES[k].share);
  return {
    plate,
    vip,
    type,
    shift: weightedPick(Object.keys(SHIFTS), (k) => SHIFTS[k].share),
    usage: between(0.3, 0.8), // chance to come on a normal weekday
    booker: between(0.5, 0.95), // chance to book instead of walking in
    favLot: weightedPick(LOT_IDS, (id) => LOT_PREF[id] ?? 1),
  };
}

const drivers = [
  ...VIP_PLATES.map((p) => makeDriver(p, true)),
  ...Array.from({ length: DRIVERS }, () => makeDriver(randomPlate(), false)),
];

// ---------- spaces (reset every day) ----------
let taken = new Map(); // spaceId → [[from, to], ...]

const isFree = (id, from, to) =>
  !(taken.get(id) ?? []).some(([a, b]) => from < b && a < to);

function take(id, from, to) {
  if (!taken.has(id)) taken.set(id, []);
  taken.get(id).push([from, to]);
}

function spaceWeight(space, driver) {
  const num = Number(space.id.replace(/\D/g, ""));
  let w = (LOT_PREF[space.lotId] ?? 1) / (1 + num * 0.08); // low numbers = closer
  if (space.lotId === driver.favLot) w *= 3;
  return w;
}

function pickSpace(driver, from, to) {
  const free = SPACES.filter((s) => isFree(s.id, from, to));
  const vipBays = free.filter((s) => s.status === "vip");
  if (driver.vip && vipBays.length) return pick(vipBays);
  const normalBays = free.filter((s) => s.status !== "vip");
  if (!normalBays.length) return null;
  return weightedPick(normalBays, (s) => spaceWeight(s, driver));
}

// ---------- one booking request ----------
function makeRequest(driver) {
  const shift = SHIFTS[driver.shift];
  const from = roundTo(
    clamp(normal(shift.mean, shift.sd), OPEN, CLOSE - 60),
    30,
  );
  const stay = roundTo(Math.max(30, normal(shift.stay, shift.staySd)), 30);
  const to = clamp(from + stay, from + 30, CLOSE);
  const lead = between(10, 300); // minutes booked in advance
  const bookedAt = roundTo(Math.max(OPEN - 60, from - lead), 5);
  return { driver, from, to, bookedAt };
}

// ---------- what actually happens to a booking ----------
function arriveForBooking(req, rain) {
  const type = TYPES[req.driver.type];
  const lead = req.from - req.bookedAt;
  // booked long in advance → more likely to forget
  const noShowP = Math.min(
    0.6,
    type.noShow * (rain ? RAIN_NO_SHOW : 1) * (1 + lead / 240),
  );
  if (chance(noShowP)) return null;

  const rush = req.driver.shift === "morning" ? 4 : 0; // morning traffic
  const offset = normal(
    type.lateMean + (rain ? RAIN_LATE : 0) + rush,
    type.lateSd,
  );
  const entry = clamp(Math.round(req.from + offset), OPEN, CLOSE - 15);
  const exit = clamp(Math.round(req.to + normal(5, 15)), entry + 15, CLOSE);
  return { entry, exit };
}

function makeWalkIn(driver) {
  const shift = SHIFTS[driver.shift];
  const entry = Math.round(
    clamp(normal(shift.mean, shift.sd + 15), OPEN, CLOSE - 30),
  );
  const stay = Math.max(20, normal(shift.stay * 0.6, shift.staySd));
  const exit = Math.round(Math.min(CLOSE, entry + stay));
  return { driver, entry, exit };
}

// ---------- main loop ----------
const endMs = Date.parse(`${END_DATE}T00:00:00Z`);
const startMs = endMs - (DAYS - 1) * DAY_MS;

const days = [];
const bookings = [];
const visits = [];
let nextBooking = 1;
let nextVisit = 1;

for (let d = 0; d < DAYS; d++) {
  const ms = startMs + d * DAY_MS;
  const date = toDate(ms);
  const weekday = new Date(ms).getUTCDay();
  const rain = chance(RAIN_CHANCE);
  const load = DAY_LOAD[weekday] * (rain ? RAIN_LOAD : 1);
  taken = new Map();

  const comers = shuffle(
    drivers.filter((dr) => chance(Math.min(1, dr.usage * load))),
  );
  const bookers = [];
  const walkers = [];
  for (const dr of comers) (chance(dr.booker) ? bookers : walkers).push(dr);

  // 1) bookings, in the order they were made
  const requests = bookers
    .map(makeRequest)
    .sort((a, b) => a.bookedAt - b.bookedAt);
  const dayVisits = [];
  let rejected = 0;

  for (const req of requests) {
    const space = pickSpace(req.driver, req.from, req.to);
    if (!space) {
      rejected++; // lot fully booked for that time
      continue;
    }
    take(space.id, req.from, req.to);
    const booking = {
      id: `b${nextBooking++}`,
      date,
      spaceId: space.id,
      plate: req.driver.plate,
      from: toTime(req.from),
      to: toTime(req.to),
      bookedAt: toTime(req.bookedAt),
    };
    bookings.push(booking);

    // 2) did they come? when?
    const visit = arriveForBooking(req, rain);
    if (visit) {
      dayVisits.push({
        ...visit,
        plate: booking.plate,
        spaceId: space.id,
        bookingId: booking.id,
      });
    }
  }

  // overstays also block the space for walk-ins
  for (const v of dayVisits) take(v.spaceId, v.entry, v.exit);

  // 3) walk-ins, in arrival order
  let turnedAway = 0;
  const walkIns = walkers.map(makeWalkIn).sort((a, b) => a.entry - b.entry);
  for (const w of walkIns) {
    const space = pickSpace(w.driver, w.entry, w.exit);
    if (!space) {
      turnedAway++;
      continue;
    }
    take(space.id, w.entry, w.exit);
    dayVisits.push({
      entry: w.entry,
      exit: w.exit,
      plate: w.driver.plate,
      spaceId: space.id,
      bookingId: null,
    });
  }

  dayVisits.sort((a, b) => a.entry - b.entry);
  for (const v of dayVisits) {
    visits.push({
      id: `v${nextVisit++}`,
      date,
      plate: v.plate,
      spaceId: v.spaceId,
      entry: toTime(v.entry),
      exit: toTime(v.exit),
      bookingId: v.bookingId,
    });
  }

  days.push({ date, weekday, rain, rejected, turnedAway });
}

// ---------- save ----------
const meta = {
  synthetic: true,
  seed: SEED,
  days: DAYS,
  from: days[0].date,
  to: days[days.length - 1].date,
  drivers: drivers.length,
};

writeFileSync(
  new URL("../src/data/history.json", import.meta.url),
  JSON.stringify({ meta, days, bookings, visits }),
);

console.log(
  `✔ ${bookings.length} bookings, ${visits.length} visits over ${DAYS} days → src/data/history.json`,
);
