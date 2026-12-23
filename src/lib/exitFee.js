import { calcFee, timeToMinutes } from "./tariff";
import { isVipPlate } from "./plates";

export const OVERSTAY_GRACE = 10; //minutes you can leave late for free
export const OVERSTAY_RATE = 2; //extra time costs 2x the normal tariff

//what a car pays when it leaves -> the note saved in the traffic log
export function exitNote({ plate, entry, exit, booking }) {
  if (isVipPlate(plate)) return { type: "vip" };
  if (!booking) return { type: "paid", amount: calcFee(entry, exit) };

  const minutes = timeToMinutes(exit) - timeToMinutes(booking.to);
  if (minutes <= OVERSTAY_GRACE) return { type: "prepaid" };
  return {
    type: "overstay",
    minutes,
    amount: calcFee(booking.to, exit) * OVERSTAY_RATE,
  };
}