import { useTranslation } from "react-i18next";
import { LuSun, LuMoon, LuBan } from "react-icons/lu";
import Pill from "../ui/Pill";
import { TARIFFS, OPEN_HOUR, CLOSE_HOUR } from "../../data/tariffs";
import { getTariffAt, formatHour, formatPrice } from "../../lib/tariff";

const ICONS = { day: LuSun, evening: LuMoon };

export default function TariffCards() {
  const { t } = useTranslation();
  const activeId = getTariffAt()?.id ?? "closed";

  const cards = [
    ...TARIFFS.map((tr) => ({
      id: tr.id,
      Icon: ICONS[tr.id],
      hours: `${formatHour(tr.start)} – ${formatHour(tr.end)}`,
      price: formatPrice(tr.price),
    })),
    {
      id: "closed",
      Icon: LuBan,
      hours: `${formatHour(CLOSE_HOUR)} – ${formatHour(OPEN_HOUR)}`,
      price: null,
    },
  ];

  return (
    <div className="grid gap-x-3 gap-y-4 sm:grid-cols-3">
      {cards.map(({ id, Icon, hours, price }) => {
        const active = id === activeId;
        return (
          <div
            key={id}
            className={`rounded-2xl border bg-surface p-5 transition ${
              active ? "border-brand ring-2 ring-brand/20" : "border-line"
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="flex size-10 items-center justify-center rounded-xl bg-soft text-brand">
                <Icon className="size-5" />
              </span>
              {active && (
                <Pill variant="mine">{t("tariffsPage.activeNow")}</Pill>
              )}
            </div>
            <p className="text-sm font-bold text-muted">
              {t(`tariffsPage.${id}`)}
            </p>
            <p className="mt-1 text-sm text-muted">{hours}</p>
            {price ? (
              <p className="mt-3 text-2xl font-extrabold">
                {price}{" "}
                <span className="text-sm font-semibold text-muted">
                  / {t("tariffsPage.perHour")}
                </span>
              </p>
            ) : (
              <p className="mt-3 text-sm font-semibold text-muted">
                {t("tariffsPage.closedText")}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
