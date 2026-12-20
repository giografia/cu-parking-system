import { LOTS } from "../data/lots";
import { SPACES } from "../data/spaces";
import { isVipPlate } from "./plates";
import { timeToMinutes } from "./tariff";
import { routeToSpace } from "./lotGraph";

export const DEFAULT_STAY = 120; //minutes fallback when K-NN doesnt predict
const BOOKED_LATER = 30; //penalty: someone booked this space for later today
const LOT_LOAD = 40; //penalty × how full the lot is (0–1)

//CSP: keep only spaces that satisfy every hard constraint
export function candidates({
  plate,
  time,
  spaces,
  bookings,
  stay = DEFAULT_STAY,
}) {
  const arrive = timeToMinutes(time);
  const leave = arrive + stay;
  const vipPlate = isVipPlate(plate);

  return spaces.filter((s) => {
    if (s.status === "occupied") return false;
    if (s.status === "booked" && !s.mine) return false; //demo bookings have no times
    const vipSpace = SPACES.find((b) => b.id === s.id)?.status === "vip";
    if (vipSpace && !vipPlate) return false;
    //no booking on this space may overlap our stay
    return !bookings.some(
      (b) =>
        b.spaceId === s.id &&
        timeToMinutes(b.from) < leave &&
        timeToMinutes(b.to) > arrive,
    );
  });
}

//objective function: lower = better
export function makeCost({ time, spaces, bookings, stay = DEFAULT_STAY }) {
  const leave = timeToMinutes(time) + stay;

  //how full each lot is right now (0–1)
  const load = {};
  for (const lot of LOTS) {
    const inLot = spaces.filter((s) => s.lotId === lot.id);
    load[lot.id] =
      inLot.filter((s) => s.status === "occupied").length / inLot.length;
  }

  const dist = {}; //A* is run once per space, then remembered
  return (space) => {
    if (dist[space.id] === undefined) {
      const lot = LOTS.find((l) => l.id === space.lotId);
      dist[space.id] = routeToSpace(lot, spaces, space.id)?.cost ?? 999;
    }
    const bookedLater = bookings.some(
      (b) => b.spaceId === space.id && timeToMinutes(b.from) >= leave,
    );
    return (
      dist[space.id] / 10 +
      (bookedLater ? BOOKED_LATER : 0) +
      load[space.lotId] * LOT_LOAD
    );
  };
}

//minimise cost
export function simulatedAnnealing({
  states,
  cost,
  neighbors,
  steps = 300,
  temp = 30,
}) {
  let current = states[Math.floor(Math.random() * states.length)];
  let best = current;
  for (let i = 0; i < steps; i++) {
    const T = temp * (1 - i / steps); //cools down to almost 0
    const options = neighbors(current);
    const next = options[Math.floor(Math.random() * options.length)];
    const delta = cost(next) - cost(current);
    //always take a better space
    if (delta < 0 || Math.random() < Math.exp(-delta / T)) current = next;
    if (cost(current) < cost(best)) best = current;
  }
  return best;
}

export function suggestSpace(args) {
  const list = candidates(args);
  if (list.length === 0) return null;
  const cost = makeCost(args);

  //neighbours = up to 3 spaces on each side in the list (nearby bays)
  const neighbors = (s) => {
    const i = list.indexOf(s);
    return list.slice(Math.max(0, i - 3), i + 4).filter((x) => x !== s);
  };

  const best =
    list.length === 1
      ? list[0]
      : simulatedAnnealing({ states: list, cost, neighbors });
  return { space: best, cost: cost(best), options: list.length };
}
