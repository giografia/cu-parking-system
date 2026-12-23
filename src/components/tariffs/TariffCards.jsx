import { useTranslation } from "react-i18next";
import { TARIFFS, OPEN_HOUR, CLOSE_HOUR } from "../../data/tariffs";
import { getTariffAt, formatHour } from "../../lib/tariff";
import Money from "../ui/Money";

//one rate board with three columns, like the sign at a car park entrance
export default function TariffCards() {
  const { t } = useTranslation();
  const activeId = getTariffAt()?.id ?? "closed";

  const cols = [
    ...TARIFFS.map((tr) => ({
      id: tr.id,
      hours: `${formatHour(tr.start)}–${formatHour(tr.end)}`,
      price: tr.price,
    })),
    {
      id: "closed",
      hours: `${formatHour(CLOSE_HOUR)}–${formatHour(OPEN_HOUR)}`,
      price: null,
    },
  ];

  return (
    <section
      aria-label={t("tariffsPage.title")}
      className="grid overflow-hidden rounded-[10px] border border-line bg-surface sm:grid-cols-3"
    >
      {cols.map(({ id, hours, price }) => {
        const active = id === activeId;
        return (
          <div
            key={id}
            className={`relative flex flex-col gap-1 border-line p-6 max-sm:border-b max-sm:last:border-b-0 sm:border-r sm:last:border-r-0 ${
              active ? "bg-soft" : ""
            }`}
          >
            {active && (
              <span className="absolute inset-x-0 top-0 h-1 bg-accent" />
            )}
            <p className="flex items-center gap-2 text-[17px] font-semibold">
              {t(`tariffsPage.${id}`)}
              {active && (
                <span className="rounded-[4px] bg-accent px-1.5 text-xs leading-5 font-semibold text-on-accent">
                  {t("tariffsPage.activeNow")}
                </span>
              )}
            </p>
            <p className="text-muted tabular">{hours}</p>
            {price ? (
              <p className="mt-4 flex items-baseline gap-1.5">
                <Money
                  amount={price}
                  className="font-display text-[56px] leading-none font-semibold"
                />
                <span className="text-muted">{t("tariffsPage.perHour")}</span>
              </p>
            ) : (
              <p className="mt-4 flex min-h-14 items-end font-display text-[26px] leading-tight font-semibold text-muted">
                {t("tariffsPage.closedText")}
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}
