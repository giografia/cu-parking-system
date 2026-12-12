const LAYOUT = "vvvvoofoof" + "ooboffooof" + "fobooooffb" + "oofoobofoo";
const STATUS = { v: "vip", o: "occupied", b: "booked", f: "free" };

export const SPACES = [...LAYOUT].map((ch, i) => ({
  id: `A${i + 1}`,
  status: STATUS[ch],
}));
