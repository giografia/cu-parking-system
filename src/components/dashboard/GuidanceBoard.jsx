import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { LuNavigation } from "react-icons/lu";
import { LOTS } from "../../data/lots";
import { nearestFreeSpace } from "../../lib/lotGraph";
import { useParking } from "../../context/ParkingContext";

//the sign outside a car park: free spaces per lot, one tick per bay
const TICK = {
  free: "bg-bay-free",
  occupied: "bg-white/22",
  booked: "bg-bay-booked",
  vip: "bg-bay-vip",
  mine: "bg-bay-mine",
};
const LEGEND = ["free", "occupied", "booked", "vip"];

export default function GuidanceBoard({ spaces }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setLotId, setSelectedId } = useParking();

  const used = spaces.filter(
    (s) => s.status === "occupied" || s.status === "booked",
  ).length;
  const pct = Math.round((used / spaces.length) * 100);
  const count = (status) => spaces.filter((s) => s.status === status).length;

  function openLot(lotId, spaceId = null) {
    setLotId(lotId);
    setSelectedId(spaceId);
    navigate("/spaces");
  }

  return (
    <section
      aria-labelledby="board-title"
      className="flex flex-col overflow-hidden rounded-[10px] bg-asphalt text-white"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 px-5 pt-5 pb-4 sm:px-6">
        <h2
          id="board-title"
          className="font-display text-[22px] leading-tight font-semibold"
        >
          {t("board.title")}
        </h2>
        <p className="text-[15px] text-white/70">
          {t("board.full", { pct, used, total: spaces.length })}
        </p>
      </div>

      <ul className="flex grow flex-col">
        {LOTS.map((lot) => {
          const lotSpaces = spaces.filter((s) => s.lotId === lot.id);
          const free = lotSpaces.filter((s) => s.status === "free").length;
          const nearest = nearestFreeSpace(lot, lotSpaces)?.spaceId;

          return (
            <li
              key={lot.id}
              className="grow grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-t border-white/10 px-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-6 sm:px-6"
            >
              <button
                type="button"
                onClick={() => openLot(lot.id)}
                className="flex items-center gap-3 rounded-md text-left focus-visible:outline-accent"
              >
                {/*lot letter, painted like a level sign */}
                <span className="flex size-11 items-center justify-center rounded-[7px] bg-white font-display text-[28px] leading-none font-bold text-asphalt">
                  {lot.id}
                </span>
                <span className="text-[15px] font-medium text-white/80 max-sm:hidden">
                  {t("board.spaces", { count: lotSpaces.length })}
                </span>
              </button>

              {/*one tick per bay, in map order */}
              <div
                aria-hidden="true"
                className="col-span-3 row-start-2 flex h-6 gap-[2px] sm:col-span-1 sm:row-start-auto"
              >
                {lotSpaces.map((s) => (
                  <span
                    key={s.id}
                    className={`min-w-0 flex-1 rounded-[1.5px] ${TICK[s.mine ? "mine" : s.status]}`}
                  />
                ))}
              </div>

              <p className="col-start-3 row-start-1 flex items-baseline justify-end gap-2 sm:col-start-auto sm:row-start-auto">
                {free > 0 ? (
                  <>
                    <span className="font-display text-[44px] leading-none font-semibold text-bay-free tabular">
                      {free}
                    </span>
                    <span className="text-[15px] text-white/70">
                      {t("board.free")}
                    </span>
                  </>
                ) : (
                  <span className="font-display text-[32px] leading-none font-semibold text-[#ff8a80]">
                    {t("board.lotFull")}
                  </span>
                )}
              </p>

              <div className="col-start-2 row-start-1 flex justify-end sm:col-start-auto sm:row-start-auto">
                {nearest ? (
                  <button
                    type="button"
                    onClick={() => openLot(lot.id, nearest)}
                    className="flex min-h-11 items-center gap-2 rounded-lg border border-white/20 px-3 text-sm font-medium text-white/90 transition-colors hover:border-accent hover:text-white focus-visible:outline-accent"
                  >
                    <LuNavigation aria-hidden="true" className="sm:hidden" />
                    <span className="max-sm:sr-only">{t("board.nearest")}</span>
                    <span className="font-display text-lg leading-none font-semibold text-accent">
                      {nearest}
                    </span>
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <ul className="mt-auto flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 bg-black/15 px-5 py-3.5 text-sm text-white/75 sm:px-6">
        {LEGEND.map((status) => (
          <li key={status} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-[2px] ${TICK[status]}`} />
            {t(`spaceStatus.${status}`)}
            <span className="font-semibold text-white tabular">
              {count(status)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
