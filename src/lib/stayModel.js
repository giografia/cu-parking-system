import history from "../data/history.json";
import { timeToMinutes } from "./tariff";
import { normalizePlate } from "./plates";
import { CLOSE_HOUR } from "../data/tariffs";

// K_NN model, predicts how long unbooked car will stay

const K = 15; // how many neighbours vote
const STEP = 15; // round the prediction to 15 min

const dayInfo = new Map(history.days.map((d) => [d.date, d]));

const isWeekend = (date) => {
  const day = new Date(`${date}T00:00`).getDay();
  return day === 0 || day === 6;
};

// 1. Training rows: every finished visit
const rows = history.visits
  .filter((v) => v.entry && v.exit)
  .map((v) => ({
    plate: normalizePlate(v.plate),
    entry: timeToMinutes(v.entry),
    weekend: isWeekend(v.date),
    rain: Boolean(dayInfo.get(v.date)?.rain),
    stay: timeToMinutes(v.exit) - timeToMinutes(v.entry),
  }))
  .filter((r) => r.stay > 0);

const OVERALL = rows.reduce((s, r) => s + r.stay, 0) / rows.length;

//2. Each drivers usual stay
const plateTotals = new Map();
for (const r of rows) {
  const t = plateTotals.get(r.plate) ?? { sum: 0, n: 0 };
  t.sum += r.stay;
  t.n += 1;
  plateTotals.set(r.plate, t);
}

// `skip` = leave one visit out, so a training row can't "see" its own answer
function usualStay(plate, skip = null) {
  const t = plateTotals.get(plate);
  if (!t) return OVERALL;
  const n = t.n - (skip !== null ? 1 : 0);
  if (n === 0) return OVERALL;
  return (t.sum - (skip ?? 0)) / n;
}

// 3. Features + scaling
const toFeatures = ({ entry, weekend, rain, usual }) => [
  entry / 60,
  weekend ? 1 : 0,
  rain ? 1 : 0,
  usual / 60,
];

const train = rows.map((r) => ({
  x: toFeatures({ ...r, usual: usualStay(r.plate, r.stay) }),
  stay: r.stay,
}));

// z-score: every feature gets mean 0 and std 1,
// so no feature wins just because its numbers are bigger
const DIMS = train[0].x.length;
const mean = Array.from(
  { length: DIMS },
  (_, i) => train.reduce((s, t) => s + t.x[i], 0) / train.length,
);
const std = mean.map(
  (m, i) =>
    Math.sqrt(
      train.reduce((s, t) => s + (t.x[i] - m) ** 2, 0) / train.length,
    ) || 1,
);
const scale = (x) => x.map((v, i) => (v - mean[i]) / std[i]);
for (const t of train) t.z = scale(t.x);

const distance = (a, b) =>
  Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));

// 4. Predict
export function predictStay({ plate, time, rain = false, date }) {
  const day = date ?? new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  const p = normalizePlate(plate);
  const entry = timeToMinutes(time);

  const z = scale(
    toFeatures({ entry, weekend: isWeekend(day), rain, usual: usualStay(p) }),
  );

  const nearest = train
    .map((t) => ({ stay: t.stay, d: distance(z, t.z) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, K);

  // closer neighbours count more
  let wSum = 0;
  let sSum = 0;
  for (const n of nearest) {
    const w = 1 / (n.d + 0.1);
    wSum += w;
    sSum += w * n.stay;
  }

  const untilClose = CLOSE_HOUR * 60 - entry;
  const rounded = Math.round(sSum / wSum / STEP) * STEP;
  const minutes = Math.max(STEP, Math.min(rounded, untilClose));

  return {
    minutes,
    neighbours: nearest,
    knownDriver: plateTotals.has(p),
  };
}
