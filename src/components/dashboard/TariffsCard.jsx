import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import Pill from "../ui/Pill";
import { TARIFFS } from "../../data/tariffs";
import { getTariffAt, formatHour, formatPrice } from "../../lib/tariff";

export default function TariffsCard() {
  const { t } = useTranslation();
  const current = getTariffAt(new Date());

  return (
    <Card title={t("tariffs.title")}>
      {TARIFFS.map((tariff) => {
        const isNow = tariff.id === current?.id;
        return (
          <div
            key={tariff.id}
            className={`flex items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 ${isNow ? "bg-soft" : ""}`}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-semibold">{t(`tariffs.${tariff.id}`)}</span>
              <span className="text-[13px] text-muted">
                {formatHour(tariff.start)} – {formatHour(tariff.end)}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-bold">{formatPrice(tariff.price)}</span>
              {isNow && <Pill variant="accent">{t("tariffs.now")}</Pill>}
            </div>
          </div>
        );
      })}
      <p className="text-xs text-muted">{t("tariffs.perHour")}</p>
    </Card>
  );
}
