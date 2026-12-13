import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { LuChevronDown } from "react-icons/lu";
import { calcFee, formatPrice, TIME_OPTIONS } from "../../lib/tariff";

const inputClass =
  "h-11 w-full cursor-pointer appearance-none rounded-[10px] border border-line bg-page pl-2.5 pr-8 text-sm text-fg transition-colors hover:border-brand";

export default function BookingPanel({ selectedId, onBook, className = "" }) {
  const { t } = useTranslation();
  const [from, setFrom] = useState("14:00");
  const [to, setTo] = useState("16:00");
  const fee = calcFee(from, to);

  return (
    <Card title={t("spaces.bookTitle")} className={className}>
      {!selectedId ? (
        <p className="text-muted">{t("spaces.pickHint")}</p>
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
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className={inputClass}
                >
                  {TIME_OPTIONS.slice(0, -1).map((time) => (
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
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className={inputClass}
                >
                  {TIME_OPTIONS.slice(1).map((time) => (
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
            onClick={() => onBook({ spaceId: selectedId, from, to, fee })}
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
