import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Card from "../ui/Card";
import { TARIFFS } from "../../data/tariffs";
import { getTariffAt, formatHour } from "../../lib/tariff";
import Money from "../ui/Money";

export default function TariffsCard() {
  const { t } = useTranslation();
  const current = getTariffAt(new Date());

  return (
    <Card
      title={t("tariffs.title")}
      action={
        <Link
          to="/tariffs"
          className="flex min-h-9 items-center rounded-md px-2 text-sm font-semibold text-brand hover:underline"
        >
          {t("tariffs.calculate")}
        </Link>
      }
    >
      <ul className="-my-1 flex flex-col">
        {TARIFFS.map((tariff) => {
          const isNow = tariff.id === current?.id;
          return (
            <li
              key={tariff.id}
              className="flex items-center gap-3 border-b border-line py-3 last:border-b-0"
            >
              <span className="flex flex-col">
                <span className="flex items-center gap-2 font-semibold">
                  {t(`tariffs.${tariff.id}`)}
                  {isNow && (
                    <span className="rounded-[4px] bg-accent px-1.5 text-xs leading-5 font-semibold text-on-accent">
                      {t("tariffs.now")}
                    </span>
                  )}
                </span>
                <span className="text-sm text-muted tabular">
                  {formatHour(tariff.start)}–{formatHour(tariff.end)}
                </span>
              </span>
              <span className="ml-auto flex items-baseline gap-1">
                <Money
                  amount={tariff.price}
                  className="font-display text-[28px] leading-none font-semibold"
                />
                <span className="text-sm text-muted">
                  {t("tariffs.perHourShort")}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      {!current && <p className="text-sm text-muted">{t("tariffs.closed")}</p>}
    </Card>
  );
}
