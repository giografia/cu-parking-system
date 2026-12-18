import { Fragment, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuCar, LuMapPin, LuSearch } from "react-icons/lu";
import { useParking } from "../../context/ParkingContext";
import Pill from "../ui/Pill";
import { useAuth } from "../../context/AuthContext";

const MAX = 5; //max results per group

//"aa-123 bb" -> "AA123BB", so dashes and spaces don't matter
const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

//where is this car? parked > booked > last seen in the log
function plateWhere(plate, parked, bookings, log) {
  if (parked[plate]) return { type: "parked", space: parked[plate].spaceId };
  const b = bookings.find((b) => b.plate === plate);
  if (b) return { type: "booked", space: b.spaceId, from: b.from, to: b.to };
  const row = log.find((r) => r.plate === plate); //log is newest first
  return { type: "seen", time: row?.time };
}

export default function SearchBox() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { spaces, activeBookings, log, parked, focusSpace } = useParking();
  const { isAdmin } = useAuth();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0); //highlighted result

  const results = useMemo(() => {
    const q = norm(query);
    if (!q) return [];

    const spaceHits = spaces
      .filter((s) => norm(s.id).startsWith(q))
      .slice(0, MAX)
      .map((s) => ({ kind: "space", key: `s-${s.id}`, space: s }));

    if (!isAdmin) return spaceHits; //space only search for non-admins

    const plates = new Set([
      ...Object.keys(parked),
      ...activeBookings.map((b) => b.plate).filter(Boolean), //old bookings have no plate
      ...log.map((r) => r.plate),
    ]);
    const plateHits = [...plates]
      .filter((p) => norm(p).includes(q))
      .slice(0, MAX)
      .map((p) => ({
        kind: "plate",
        key: `p-${p}`,
        plate: p,
        where: plateWhere(p, parked, activeBookings, log),
      }));

    return [...spaceHits, ...plateHits];
  }, [query, spaces, activeBookings, log, parked, isAdmin]);

  function choose(item) {
    if (item.kind === "space") {
      focusSpace(item.space);
      navigate("/spaces");
    } else {
      navigate(`/traffic?plate=${encodeURIComponent(item.plate)}`);
    }
    setQuery("");
    setOpen(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") return setOpen(false);
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    }
  }

  function whereText(w) {
    if (w.type === "parked") return t("search.parked", { space: w.space });
    if (w.type === "booked") return t("search.booked", w);
    return t("search.seen", { time: w.time });
  }

  const showList = open && query.trim() !== "";

  return (
    <div className="relative flex items-center">
      <LuSearch
        aria-hidden="true"
        size={18}
        className="pointer-events-none absolute left-3 text-muted"
      />
      <input
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls="search-results"
        aria-label={t("topbar.search")}
        placeholder={t("topbar.search")}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className="h-11 w-full min-w-0 rounded-xl border border-line bg-surface pr-3 pl-10 text-sm text-fg placeholder:text-muted sm:w-56 transition duration-150 hover:border-brand focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
      />

      {showList && (
        <ul
          id="search-results"
          role="listbox"
          className="absolute top-full left-0 z-20 mt-2 w-[min(20rem,calc(100vw-2rem))] animate-fade-up rounded-xl border border-line bg-surface p-1.5 shadow-lg"
        >
          {results.length === 0 && (
            <li className="px-3 py-2.5 text-sm text-muted">
              {t("search.empty")}
            </li>
          )}

          {results.map((item, i) => (
            <Fragment key={item.key}>
              {/*group heading when the kind changes */}
              {(i === 0 || results[i - 1].kind !== item.kind) && (
                <li
                  role="presentation"
                  className="px-3 pt-2 pb-1 text-xs font-bold text-muted"
                >
                  {t(item.kind === "space" ? "search.spaces" : "search.plates")}
                </li>
              )}

              <li
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()} //keep input focused, so onBlur doesn't close the list before the click
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(item)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                  i === active ? "bg-soft" : ""
                }`}
              >
                {item.kind === "space" ? (
                  <>
                    <LuMapPin
                      aria-hidden="true"
                      size={16}
                      className="shrink-0 text-muted"
                    />
                    <span className="font-bold">{item.space.id}</span>
                    <span className="text-muted">
                      {t("spaces.lot", { id: item.space.lotId })}
                    </span>
                    <span className="ml-auto">
                      <Pill
                        variant={item.space.mine ? "mine" : item.space.status}
                      >
                        {item.space.mine
                          ? t("spaces.legend.mine")
                          : t(`status.${item.space.status}`)}
                      </Pill>
                    </span>
                  </>
                ) : (
                  <>
                    <LuCar
                      aria-hidden="true"
                      size={16}
                      className="shrink-0 text-muted"
                    />
                    <span className="font-bold tracking-wide">
                      {item.plate}
                    </span>
                    <span className="ml-auto text-right text-xs text-muted">
                      {whereText(item.where)}
                    </span>
                  </>
                )}
              </li>
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}
