import { VIP_PLATES } from "../data/vipPlates";

//aa 777 aa or AA777AA -> AA-777-AA
export function normalizePlate(plate) {
  const raw = plate.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = raw.match(/^([A-Z]{2})(\d{3})([A-Z]{2})$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : raw;
}

export function isVipPlate(plate) {
  return VIP_PLATES.includes(normalizePlate(plate));
}

export function isValidPlate(plate) {
  return /^[A-Z]{2}-\d{3}-[A-Z]{2}$/.test(normalizePlate(plate));
}

//"tb482ks" turns into "TB-482-KS" while typing
export function formatPlate(v) {
  const raw = v
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
  return [raw.slice(0, 2), raw.slice(2, 5), raw.slice(5)]
    .filter(Boolean)
    .join("-");
}
