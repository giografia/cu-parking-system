import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import Money from "../ui/Money";
import TimeSelect from "../ui/TimeSelect";
import {
  TIME_OPTIONS,
  calcFee,
  feeBreakdown,
  formatPrice,
  formatDuration,
} from "../../lib/tariff";

export default function FeeCalculator() {
  const { t } = useTranslation();
  const [from, setFrom] = useState("09:00");
  const [to, setTo] = useState("12:00");

  const total = calcFee(from, to);
  const parts = feeBreakdown(from, to);

  return (
    <Card title={t("tariffsPage.calcTitle")}>
      <div className="flex gap-3">
        <TimeSelect
          label={t("tariffsPage.from")}
          value={from}
          options={TIME_OPTIONS}
          onChange={setFrom}
        />
        <TimeSelect
          label={t("tariffsPage.to")}
          value={to}
          options={TIME_OPTIONS}
          onChange={setTo}
        />
      </div>

      {parts.length === 0 ? (
        <p role="alert" className="font-medium text-danger">
          {t("tariffsPage.invalid")}
        </p>
      ) : (
        <>
          <ul className="divide-y divide-line border-y border-line">
            {parts.map((p) => (
              <li key={p.id} className="flex justify-between py-3">
                <span>
                  {t(`tariffsPage.${p.id}`)}{" "}
                  <span className="text-muted">
                    ({formatDuration(p.minutes, t)})
                  </span>
                </span>
                <span className="font-medium tabular">
                  {formatPrice(p.amount)}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">{t("tariffsPage.total")}</span>
            <Money
              amount={total}
              className="font-display text-[44px] leading-none font-semibold"
            />
          </div>
        </>
      )}
    </Card>
  );
}
