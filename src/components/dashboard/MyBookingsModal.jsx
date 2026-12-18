import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LuX,
  LuClock,
  LuCar,
  LuWallet,
  LuCalendarPlus,
  LuNavigation,
} from "react-icons/lu";
import Pill from "../ui/Pill";
import { useParking } from "../../context/ParkingContext";
import { SPACES } from "../../data/spaces";
import { calcFee, formatPrice, timeToMinutes } from "../../lib/tariff";

const isToday = (d) => new Date(d).toDateString() === new Date().toDateString();

const isVipSpace = (id) => SPACES.find((s) => s.id === id)?.status === "vip";

//"HH:MM" strings compare correctly as text
function statusOf(b, now) {
  if (now < b.from) return "upcoming";
  if (now < b.to) return "active";
  return "ended";
}

const STATUS_VARIANT = { upcoming: "booked", active: "free", ended: "neutral" };

function duration(from, to, t) {
  const mins = timeToMinutes(to) - timeToMinutes(from);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [
    h > 0 && t("myBookings.hours", { h }),
    m > 0 && t("myBookings.minutes", { m }),
  ]
    .filter(Boolean)
    .join(" ");
}

function Detail({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-2">
      <Icon
        aria-hidden="true"
        size={16}
        className="mt-0.5 shrink-0 text-muted"
      />
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate font-semibold text-fg">{children}</p>
      </div>
    </div>
  );
}

export default function MyBookingsModal() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    myBookings,
    spaces,
    focusSpace,
    now,
    bookingsOpen,
    closeBookings,
    cancelBooking,
  } = useParking();

  const [confirmId, setConfirmId] = useState(null); //booking waiting for "Yes, cancel"
  //close on Esc
  useEffect(() => {
    if (!bookingsOpen) return;
    const onKey = (e) => e.key === "Escape" && closeBookings();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [bookingsOpen, closeBookings]);

  if (!bookingsOpen) return null;

  //todays bookings, ended ones included, earliest first
  const list = myBookings
    .filter((b) => isToday(b.createdAt))
    .sort((a, b) => a.from.localeCompare(b.from));

  function showOnMap(b) {
    const space = spaces.find((s) => s.id === b.spaceId);
    if (space) focusSpace(space);
    closeBookings();
    navigate("/spaces");
  }

  return (
    <div
      onMouseDown={closeBookings}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-bookings-title"
        onMouseDown={(e) => e.stopPropagation()} //clicks inside dont close it
        className="animate-fade-up flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-line bg-surface shadow-xl"
      >
        {/*header */}
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <h2 id="my-bookings-title" className="text-lg font-bold text-fg">
              {t("myBookings.title")}
            </h2>
            <p className="text-sm text-muted">
              {t("myBookings.subtitle", { count: list.length })}
            </p>
          </div>
          <button
            onClick={closeBookings}
            aria-label={t("myBookings.close")}
            className="rounded-lg p-1.5 text-muted transition hover:bg-soft hover:text-fg"
          >
            <LuX size={20} />
          </button>
        </div>

        {/*list */}
        <div className="overflow-y-auto px-5 pb-5">
          {list.length === 0 ? (
            <p className="rounded-xl bg-soft p-4 text-sm text-muted">
              {t("myBookings.empty")}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {list.map((b) => {
                const status = statusOf(b, now);
                const lotId = SPACES.find((s) => s.id === b.spaceId)?.lotId;
                const fee = isVipSpace(b.spaceId)
                  ? t("myBookings.vipFree")
                  : formatPrice(calcFee(b.from, b.to));
                const bookedAt = new Date(b.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                });

                return (
                  <li
                    key={b.id}
                    className={`rounded-xl border border-line bg-soft p-4 ${
                      status === "ended" ? "opacity-60" : ""
                    }`}
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <span className="text-lg font-bold text-fg">
                        {b.spaceId}
                      </span>
                      <span className="text-sm text-muted">
                        {t("spaces.lot", { id: lotId })}
                      </span>
                      <span className="ml-auto">
                        <Pill variant={STATUS_VARIANT[status]}>
                          {t(`myBookings.status.${status}`)}
                        </Pill>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <Detail icon={LuClock} label={t("myBookings.time")}>
                        {b.from} – {b.to} · {duration(b.from, b.to, t)}
                      </Detail>
                      <Detail icon={LuCar} label={t("myBookings.plate")}>
                        {b.plate ?? "—"}
                      </Detail>
                      <Detail icon={LuWallet} label={t("myBookings.fee")}>
                        {fee}
                      </Detail>
                      <Detail
                        icon={LuCalendarPlus}
                        label={t("myBookings.bookedAt")}
                      >
                        {bookedAt}
                      </Detail>
                    </div>

                    {status !== "ended" && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <button
                          onClick={() => showOnMap(b)}
                          className="flex items-center gap-1.5 text-sm font-semibold text-accent transition hover:opacity-80"
                        >
                          <LuNavigation size={15} /> {t("myBookings.showOnMap")}
                        </button>

                        {/*only bookings that haven't started can be cancelled */}
                        {status === "upcoming" &&
                          (confirmId === b.id ? (
                            <div className="flex items-center gap-2 text-sm">
                              <span className="text-muted">
                                {t("myBookings.cancelConfirm")}
                              </span>
                              <button
                                onClick={() => setConfirmId(null)}
                                className="rounded-lg px-2 py-1 font-semibold text-muted transition hover:bg-surface hover:text-fg"
                              >
                                {t("myBookings.cancelKeep")}
                              </button>
                              <button
                                onClick={() => {
                                  cancelBooking(b.id);
                                  setConfirmId(null);
                                }}
                                className="rounded-lg bg-danger px-2 py-1 font-semibold text-white transition hover:opacity-90"
                              >
                                {t("myBookings.cancelYes")}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmId(b.id)}
                              className="flex items-center gap-1.5 text-sm font-semibold text-danger transition hover:opacity-80"
                            >
                              <LuX size={15} /> {t("myBookings.cancel")}
                            </button>
                          ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
