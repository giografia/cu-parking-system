import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import Pill from "../ui/Pill";
import ParkingLot from "./ParkingLot";
import SimBadge from "../ui/SimBadge";
import { LuNavigation } from "react-icons/lu";

const ORDER = ["free", "occupied", "booked", "mine", "vip"];

export default function LotMap({
  lots,
  lotId,
  onLotChange,
  spaces,
  selectedId,
  onPick,
  onNearest,
  className = "",
}) {
  const { t } = useTranslation();
  const lot = lots.find((l) => l.id === lotId);
  const count = (key) =>
    key === "mine"
      ? spaces.filter((s) => s.mine).length
      : spaces.filter((s) => s.status === key && !s.mine).length;

  return (
    <Card className={className}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2" role="tablist">
          {lots.map((l) => {
            const active = l.id === lotId;
            return (
              <button
                key={l.id}
                role="tab"
                aria-selected={active}
                onClick={() => onLotChange(l.id)}
                className={`h-9 rounded-[10px] border px-3.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-brand bg-brand text-on-brand"
                    : "border-line bg-surface text-fg hover:bg-soft"
                }`}
              >
                {t("spaces.lot", { id: l.id })}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNearest}
          disabled={count("free") === 0}
          className="flex h-9 items-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 text-sm font-semibold text-fg transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LuNavigation className="text-accent" />
          {t("spaces.nearest")}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {ORDER.map((status) => (
          <Pill key={status} variant={status}>
            {t(`spaces.legend.${status}`)} · {count(status)}
          </Pill>
        ))}
        <SimBadge
          label={t("sim.demo")}
          title={t("sim.mapHint")}
          className="ml-auto"
        />
      </div>

      <ParkingLot
        lot={lot}
        spaces={spaces}
        selectedId={selectedId}
        onPick={onPick}
        label={t("spaces.lot", { id: lot.id })}
      />
    </Card>
  );
}
