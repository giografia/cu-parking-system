import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { LuChevronDown } from "react-icons/lu";
import {
  calcFee,
  formatPrice,
  timeToMinutes,
  TIME_OPTIONS,
} from "../../lib/tariff";
import { useParking } from "../../context/ParkingContext";

const inputClass =
  "h-11 w-full cursor-pointer appearance-none rounded-[10px] border border-line bg-page pl-2.5 pr-8 text-sm text-fg transition-colors hover:border-brand";

export default function BookingPanel({ selectedId, onBook, className = "" }) {
  const { t } = useTranslation();
  const { now } = useParking();
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);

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
  const fee = isClosed ? 0 : calcFee(start, end);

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

          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-muted">
              {t("spaces.fee")}
            </span>
            <span className="text-[22px] font-bold">{formatPrice(fee)}</span>
          </div>

          <button
            onClick={() =>
              onBook({ spaceId: selectedId, from: start, to: end, fee })
            }
            disabled={fee === 0}
            className="min-h-12 rounded-[10px] bg-brand text-[15px] font-bold text-on-brand
           transition duration-200 ease-out
           enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:hover:shadow-brand/30
           enabled:active:translate-y-0 enabled:active:scale-[0.98]
           disabled:cursor-not-allowed disabled:opacity-50
           motion-reduce:transition-none"
          >
            {t("spaces.book")}
          </button>

          <p className="text-xs text-muted">{t("spaces.simNote")}</p>
        </div>
      )}
    </Card>
  );
}
