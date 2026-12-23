import { calcFee, timeToMinutes, walkInFee } from "./tariff";
import { isVipPlate } from "./plates";

export const EARLY_GRACE = 10; //minutes you can arrive early for free
export const OVERSTAY_GRACE = 10; //minutes you can leave late for free
export const OVERSTAY_RATE = 2; //extra time costs 2x the normal tariff

//the bookings a car used, as one { from, to }
//(10:00–12:00 + 12:00–14:00 on the same space = 10:00–14:00)
export function joinBookings(list) {
  if (list.length === 0) return null;
  const [first, ...rest] = [...list].sort((a, b) =>
    a.from.localeCompare(b.from),
  );
  let to = first.to;
  for (const b of rest) if (b.from === to) to = b.to;
  return { from: first.from, to };
}

//what a car pays when it leaves -> the note saved in the traffic log
export function exitNote({ plate, entry, exit, booking }) {
  if (isVipPlate(plate)) return { type: "vip" };
  //walk-in: a short stop is free, otherwise the whole stay is paid
  if (!booking) {
    const amount = walkInFee(entry, exit);
    if (amount > 0) return { type: "paid", amount };
    return {
      type: "freeStay",
      minutes: timeToMinutes(exit) - timeToMinutes(entry),
    };
  }

  //time parked before the booking started: normal tariff
  const earlyEnd = exit < booking.from ? exit : booking.from; //left before it even started?
  const early = timeToMinutes(earlyEnd) - timeToMinutes(entry);
  const earlyFee = early > EARLY_GRACE ? calcFee(entry, earlyEnd) : 0;

  //time parked after the booking ended: 2x tariff
  const over = timeToMinutes(exit) - timeToMinutes(booking.to);
  const overFee =
    over > OVERSTAY_GRACE ? calcFee(booking.to, exit) * OVERSTAY_RATE : 0;

  if (earlyFee && overFee)
    return { type: "earlyOverstay", early, over, amount: earlyFee + overFee };
  if (earlyFee) return { type: "earlyStay", minutes: early, amount: earlyFee };
  if (overFee) return { type: "overstay", minutes: over, amount: overFee };
  return { type: "prepaid" };
}
