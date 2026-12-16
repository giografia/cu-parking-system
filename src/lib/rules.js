import { and, not, forwardChain } from "./logic";
import { SPACES } from "../data/spaces";
import { isVipPlate, normalizePlate } from "./plates";
import { timeToMinutes } from "./tariff";

export const RULES = [
  { id: "vipOnly", if: and("vipSpace", not("vipPlate")), then: "deny" },
  {
    id: "bookedByOther",
    if: and("bookedByOther", not("hasBooking")),
    then: "deny",
  },
  { id: "booked", if: and("hasBooking", not("deny")), then: "allow" },
  { id: "walkIn", if: and(not("hasBooking"), not("deny")), then: "walkIn" },
];

//turn gate into true/false facts
export function gateFacts({ plate, spaceId, time, bookings }) {
  const t = timeToMinutes(time);
  const me = normalizePlate(plate);
  const live = bookings.filter(
    (b) => b.spaceId === spaceId && timeToMinutes(b.to) > t,
  );
  return {
    vipSpace: SPACES.find((s) => s.id === spaceId)?.status === "vip",
    vipPlate: isVipPlate(plate),
    hasBooking: live.some((b) => normalizePlate(b.plate ?? "") === me),
    bookedByOther: live.some((b) => normalizePlate(b.plate ?? "") !== me),
  };
}

export function decide(facts) {
  const { facts: known, fired } = forwardChain(RULES, facts);
  const verdict = known.deny ? "deny" : known.allow ? "allow" : "walkIn";
  return { verdict, fired, rule: fired[0]?.id };
}
