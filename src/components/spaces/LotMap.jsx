import { useTranslation } from "react-i18next";
import ParkingLot from "./ParkingLot";
import SimBadge from "../ui/SimBadge";
import { LuNavigation } from "react-icons/lu";

const ORDER = ["free", "occupied", "booked", "mine", "vip"];
const SWATCH = {
  free: "bg-bay-free",
  occupied: "bg-aisle-mark",
  booked: "bg-bay-booked",
  mine: "bg-bay-mine",
  vip: "bg-bay-vip",
};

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
    <section
      aria-label={t("spaces.lot", { id: lot.id })}
      className={`flex flex-col gap-4 rounded-[10px] border border-line bg-surface p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/*lot switcher, drawn like the level signs in a car park */}
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="font-medium text-muted">
            {t("spaces.lotWord")}
          </span>
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label={t("spaces.lots")}
          >
            {lots.map((l) => {
              const active = l.id === lotId;
              return (
                <button
                  key={l.id}
                  role="tab"
                  aria-selected={active}
                  aria-label={t("spaces.lot", { id: l.id })}
                  onClick={() => onLotChange(l.id)}
                  className={`flex size-11 items-center justify-center rounded-[7px] border-2 font-display text-[26px] leading-none font-bold transition-colors ${
                    active
                      ? "border-brand bg-brand text-on-brand"
                      : "border-line text-fg hover:border-brand"
                  }`}
                >
                  {l.id}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onNearest}
          disabled={count("free") === 0}
          className="btn btn-quiet"
        >
          <LuNavigation aria-hidden="true" className="text-brand" />
          {t("spaces.nearest")}
        </button>
      </div>

      <ParkingLot
        lot={lot}
        spaces={spaces}
        selectedId={selectedId}
        onPick={onPick}
        label={t("spaces.lot", { id: lot.id })}
      />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {ORDER.map((status) => (
          <span key={status} className="flex items-center gap-2 text-muted">
            <span className={`size-3 rounded-[3px] ${SWATCH[status]}`} />
            {t(`spaces.legend.${status}`)}
            <span className="font-semibold text-fg tabular">
              {count(status)}
            </span>
          </span>
        ))}
        <SimBadge
          label={t("sim.demo")}
          title={t("sim.mapHint")}
          className="ml-auto"
        />
      </div>
    </section>
  );
}
