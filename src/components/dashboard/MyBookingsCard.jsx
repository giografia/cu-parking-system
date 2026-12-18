import { useTranslation } from "react-i18next";
import { LuClock } from "react-icons/lu";
import Card from "../ui/Card";
import { useParking } from "../../context/ParkingContext";

export default function MyBookingsCard({ className = "" }) {
  const { t } = useTranslation();
  const { myActiveBookings, openBookings } = useParking(); //was activeBookings (everyone's)

  //earliest first
  const sorted = [...myActiveBookings].sort((a, b) =>
    a.from.localeCompare(b.from),
  );

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={t("myBookings.open")}
      onClick={openBookings}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openBookings();
        }
      }}
      className={`group cursor-pointer rounded-2xl transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/40 ${className}`}
    >
      <Card
        title={t("dashboard.myBookings")}
        className="h-full transition group-hover:border-brand"
      >
        {sorted.length === 0 ? (
          <p className="text-sm text-muted">{t("dashboard.noBookings")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {sorted.map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between rounded-[10px] bg-soft p-3"
              >
                <span className="text-base font-bold">{b.spaceId}</span>
                <span className="flex items-center gap-1.5 text-sm text-muted">
                  <LuClock className="size-4" />
                  {b.from} – {b.to}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
