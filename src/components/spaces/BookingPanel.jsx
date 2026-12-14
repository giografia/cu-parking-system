import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { LuChevronDown, LuCrown } from "react-icons/lu";
import {
  calcFee,
  formatPrice,
  timeToMinutes,
  TIME_OPTIONS,
} from "../../lib/tariff";
import { useParking } from "../../context/ParkingContext";
import {
  formatPlate,
  isValidPlate,
  isVipPlate,
  normalizePlate,
} from "../../lib/plates";

const inputClass =
  "h-11 w-full cursor-pointer appearance-none rounded-[10px] border border-line bg-page pl-2.5 pr-8 text-sm text-fg transition-colors hover:border-brand";

export default function BookingPanel({
  selectedId,
  isVip,
  onBook,
  className = "",
}) {
  const { t } = useTranslation();
  const { now } = useParking();
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [plate, setPlate] = useState("");
  const [error, setError] = useState(null); //{ id: spaceId, key: i18n key }

  //the current half-hour still counts (at 17:41 you can pick 17:30)
  const nowMin = timeToMinutes(now);
  const fromOptions = TIME_OPTIONS.slice(0, -1).filter(
    (time) => timeToMinutes(time) > nowMin - 30,
  );

  //if the picked time has passed (or nothing picked yet), use the first valid one
  const start = fromOptions.includes(from) ? from : fromOptions[0];
  const toOptions = TIME_OPTIONS.filter((time) => time > start);
  const end = toOptions.includes(to)
    ? to
    : toOptions[Math.min(3, toOptions.length - 1)]; //default: 2 hours

  const isClosed = fromOptions.length === 0; //after 22:30, nothing left today
  const fee = isClosed || isVip ? 0 : calcFee(start, end);
  const errorKey = error?.id === selectedId ? error.key : null; //error only for the space it happened on

  function handleClick() {
    if (!isValidPlate(plate)) {
      setError({ id: selectedId, key: "spaces.plateInvalid" });
      return;
    }
    if (isVip && !isVipPlate(plate)) {
      setError({ id: selectedId, key: "spaces.vipDenied" });
      return;
    }
    onBook({
      spaceId: selectedId,
      from: start,
      to: end,
      fee,
      plate: normalizePlate(plate),
      vip: isVip,
    });
  }

  return (
    <Card title={t("spaces.bookTitle")} className={className}>
      {!selectedId ? (
        <p className="text-muted">{t("spaces.pickHint")}</p>
      ) : isClosed ? (
        <p className="text-muted">{t("spaces.closedToday")}</p>
      ) : (
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between rounded-[10px] bg-soft p-3">
            <span className="text-[13px] font-semibold text-muted">
              {t("spaces.space")}
            </span>
            <span className="text-xl font-bold">{selectedId}</span>
          </div>
          {isVip && (
            <p className="flex items-center gap-2 rounded-[10px] bg-vip-bg p-3 text-xs font-semibold text-vip-fg">
              <LuCrown className="size-4 shrink-0" />
              {t("spaces.vipNote")}
            </p>
          )}

          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1 text-xs font-semibold text-muted">
              {t("spaces.from")}
              <span className="relative">
                <select
                  value={start}
                  onChange={(e) => setFrom(e.target.value)}
                  className={inputClass}
                >
                  {fromOptions.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
                <LuChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              </span>
            </label>
            <label className="flex flex-1 flex-col gap-1 text-xs font-semibold text-muted">
              {t("spaces.to")}
              <span className="relative">
                <select
                  value={end}
                  onChange={(e) => setTo(e.target.value)}
                  className={inputClass}
                >
                  {toOptions.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
                <LuChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              </span>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
            {t("payment.plate")}
            <input
              value={plate}
              onChange={(e) => {
                setPlate(formatPlate(e.target.value));
                setError(null);
              }}
              placeholder="AA-123-BB"
              maxLength={9}
              autoComplete="off"
              className={`h-11 w-full rounded-[10px] border bg-page px-2.5 text-sm text-fg uppercase transition-colors hover:border-brand ${
                errorKey ? "border-red-500" : "border-line"
              }`}
            />
            {errorKey && (
              <span className="font-medium text-red-500">{t(errorKey)}</span>
            )}
          </label>

          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-muted">
              {t("spaces.fee")}
            </span>
            <span className="text-[22px] font-bold">
              {isVip ? t("spaces.vipFree") : formatPrice(fee)}
            </span>
          </div>

          <button
            onClick={handleClick}
            disabled={plate.trim() === "" || (!isVip && fee === 0)}
            className="min-h-12 rounded-[10px] bg-brand text-[15px] font-bold text-on-brand
           transition duration-200 ease-out
           enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:hover:shadow-brand/30
           enabled:active:translate-y-0 enabled:active:scale-[0.98]
           disabled:cursor-not-allowed disabled:opacity-50
           motion-reduce:transition-none"
          >
            {isVip ? t("spaces.vipBook") : t("spaces.book")}
          </button>

          <p className="text-xs text-muted">{t("spaces.simNote")}</p>
        </div>
      )}
    </Card>
  );
}
