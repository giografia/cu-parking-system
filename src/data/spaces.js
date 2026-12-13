import { LOTS, lotSize } from "./lots";

//v = VIP, o = occupied, b = pre-booked, f = free

const DEMO = {
  A: "vvvvoofoof" + "ooboffooof" + "fobooooffb" + "oofoobofoo",
  B: "vvoofbfo" + "ofoobfoo" + "fobofoo" + "oofbofo",
  C: "vvoofoobfoof" + "foobofoofobo",
};
const STATUS = { v: "vip", o: "occupied", b: "booked", f: "free" };

export const SPACES = LOTS.flatMap((lot) =>
  Array.from({ length: lotSize(lot) }, (_, i) => ({
    id: `${lot.id}${i + 1}`,
    lotId: lot.id,
    status: STATUS[DEMO[lot.id]?.[i]] ?? "free",
  })),
);
