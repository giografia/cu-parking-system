import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuX, LuNavigation } from "react-icons/lu";
import Pill from "../ui/Pill";
import Plate from "../ui/Plate";
import Modal, { ModalHeader } from "../ui/Modal";
import { useParking } from "../../context/ParkingContext";
import { SPACES } from "../../data/spaces";
import { calcFee, formatPrice, timeToMinutes } from "../../lib/tariff";

const isToday = (d) => new Date(d).toDateString() === new Date().toDateString();

const isVipSpace = (id) => SPACES.find((s) => s.id === id)?.status === "vip";

//"HH:MM" strings compare correctly as text
function statusOf(b, now) {
  if (b.leftAt) return "ended";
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

function Detail({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-0.5 truncate font-medium text-fg tabular">
        {children}
      </dd>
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
    <Modal
      onClose={closeBookings}
      labelledBy="my-bookings-title"
      className="max-w-lg"
    >
      <ModalHeader
        id="my-bookings-title"
        title={t("myBookings.title")}
        subtitle={t("myBookings.subtitle", { count: list.length })}
        onClose={closeBookings}
        closeLabel={t("myBookings.close")}
      />

      <div className="overflow-y-auto px-6 pt-5 pb-6">
        {list.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line p-5 text-muted">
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
                  className={`rounded-lg border border-line p-4 ${
                    status === "ended" ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-[36px] leading-none font-semibold">
                      {b.spaceId}
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="text-sm text-muted">
                        {t("spaces.lot", { id: lotId })}
                      </span>
                      <Plate plate={b.plate} />
                    </span>
                    <span className="ml-auto self-start">
                      <Pill variant={STATUS_VARIANT[status]}>
                        {t(`myBookings.status.${status}`)}
                      </Pill>
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-[15px] sm:grid-cols-[1.2fr_1fr_1fr]">
                    <Detail label={t("myBookings.time")}>
                      {b.from}–{b.to}{" "}
                      <span className="text-muted">
                        ({duration(b.from, b.to, t)})
                      </span>
                    </Detail>
                    <Detail label={t("myBookings.fee")}>{fee}</Detail>
                    <Detail label={t("myBookings.bookedAt")}>{bookedAt}</Detail>
                  </dl>

                  {status !== "ended" && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button
                        onClick={() => showOnMap(b)}
                        className="flex min-h-10 items-center gap-1.5 rounded-md text-[15px] font-semibold text-brand hover:underline"
                      >
                        <LuNavigation aria-hidden="true" size={15} />
                        {t("myBookings.showOnMap")}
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
                              className="min-h-9 rounded-md px-2.5 font-semibold text-muted hover:bg-page hover:text-fg"
                            >
                              {t("myBookings.cancelKeep")}
                            </button>
                            <button
                              onClick={() => {
                                cancelBooking(b.id);
                                setConfirmId(null);
                              }}
                              className="min-h-9 rounded-md bg-danger px-3 font-semibold text-white hover:opacity-90"
                            >
                              {t("myBookings.cancelYes")}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmId(b.id)}
                            className="flex min-h-10 items-center gap-1.5 rounded-md text-[15px] font-semibold text-danger hover:underline"
                          >
                            <LuX aria-hidden="true" size={15} />
                            {t("myBookings.cancel")}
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
    </Modal>
  );
}
