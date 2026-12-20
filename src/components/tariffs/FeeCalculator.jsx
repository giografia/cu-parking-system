import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import {
  TIME_OPTIONS,
  calcFee,
  feeBreakdown,
  formatPrice,
  formatDuration,
} from "../../lib/tariff";

const field =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg outline-none transition focus:border-brand";
const label = "mb-1.5 block text-xs font-bold text-muted";

export default function FeeCalculator() {
  const { t } = useTranslation();
  const [from, setFrom] = useState("09:00");
  const [to, setTo] = useState("12:00");

  const total = calcFee(from, to);
  const parts = feeBreakdown(from, to);

  return (
    <Card title={t("tariffsPage.calcTitle")}>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label}>{t("tariffsPage.from")}</label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={field}
          >
            {TIME_OPTIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>{t("tariffsPage.to")}</label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={field}
          >
            {TIME_OPTIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      {parts.length === 0 ? (
        <p className="mt-4 text-sm font-bold text-danger">
          {t("tariffsPage.invalid")}
        </p>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-line text-sm">
            {parts.map((p) => (
              <li key={p.id} className="flex justify-between py-2.5">
                <span>
                  {t(`tariffsPage.${p.id}`)}{" "}
                  <span className="text-muted">
                    · {formatDuration(p.minutes, t)}
                  </span>
                </span>
                <span className="font-semibold">{formatPrice(p.amount)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between rounded-xl bg-soft p-3">
            <span className="font-bold">{t("tariffsPage.total")}</span>
            <span className="text-xl font-extrabold text-brand">
              {formatPrice(total)}
            </span>
          </div>
        </>
      )}
    </Card>
  );
}
