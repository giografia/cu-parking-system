import { TARIFFS, OPEN_HOUR, CLOSE_HOUR } from "../data/tariffs";

export function isHourInTariff(hour, tariff) {
  return hour >= tariff.start && hour < tariff.end;
}

//returns undefined when the parking is closed (23:00–08:00)
export function getTariffAt(date = new Date()) {
  return TARIFFS.find((t) => isHourInTariff(date.getHours(), t));
}

export const formatHour = (h) => `${String(h).padStart(2, "0")}:00`;
export const formatPrice = (n) => `${n.toFixed(2)} ₾`;

export function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
export const FREE_MINUTES = 20;
//adds up the price minute by minute, so a booking that crosses
// 18:00 is charged the right rate for each part.
//returns 0 for an invalid booking (end before start, or outside opening hours).
export function calcFee(from, to) {
  if (!from || !to) return 0;
  const start = timeToMinutes(from);
  const end = timeToMinutes(to);
  if (end <= start) return 0;
  if (start < OPEN_HOUR * 60 || end > CLOSE_HOUR * 60) return 0;

  let total = 0;
  for (let m = start; m < end; m++) {
    const tariff = TARIFFS.find((t) => isHourInTariff(Math.floor(m / 60), t));
    total += tariff.price / 60;
  }
  return Math.round(total * 100) / 100;
}
export function walkInFee(entry, exit) {
  const stay = timeToMinutes(exit) - timeToMinutes(entry);
  return stay <= FREE_MINUTES ? 0 : calcFee(entry, exit);
}
// "08:00", "08:30", … "23:00"
export const TIME_OPTIONS = [];
for (let m = OPEN_HOUR * 60; m <= CLOSE_HOUR * 60; m += 30) {
  TIME_OPTIONS.push(
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`,
  );
}

//splits a stay into tariff parts: [{ id, minutes, amount }]
//returns [] for an invalid stay (same rules as calcFee)
export function feeBreakdown(from, to) {
  if (calcFee(from, to) === 0) return [];
  const start = timeToMinutes(from);
  const end = timeToMinutes(to);

  return TARIFFS.map((t) => {
    const s = Math.max(start, t.start * 60);
    const e = Math.min(end, t.end * 60);
    const minutes = Math.max(0, e - s);
    return {
      id: t.id,
      minutes,
      amount: Math.round(((minutes * t.price) / 60) * 100) / 100,
    };
  }).filter((part) => part.minutes > 0);
}
//"3 h", "30 min" or "1 h 30 min" (units translated through t)
export function formatDuration(minutes, t) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return t("units.min", { count: m });
  if (!m) return t("units.h", { count: h });
  return `${t("units.h", { count: h })} ${t("units.min", { count: m })}`;
}
