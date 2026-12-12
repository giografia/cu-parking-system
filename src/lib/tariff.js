import { TARIFFS } from "../data/tariffs";

export function isHourInTariff(hour, tariff) {
  //day range 8-18, evening range 18-23
  return tariff.start < tariff.end
    ? hour >= tariff.start && hour < tariff.end
    : hour >= tariff.start || hour < tariff.end;
}

export function getTariffAt(date = new Date()) {
  return TARIFFS.find((t) => isHourInTariff(date.getHours(), t));
}

export const formatHour = (h) => `${String(h).padStart(2, "0")}:00`;
export const formatPrice = (n) => `${n.toFixed(2)} ₾`;
