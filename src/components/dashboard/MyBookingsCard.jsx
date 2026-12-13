import { useTranslation } from "react-i18next";
import { LuClock } from "react-icons/lu";
import Card from "../ui/Card";
import { useParking } from "../../context/ParkingContext";

export default function MyBookingsCard({ className = "" }) {
  const { t } = useTranslation();
  const { activeBookings } = useParking();

  //earliest first
  const sorted = [...activeBookings].sort((a, b) =>
    a.from.localeCompare(b.from),
  );

  return (
    <Card title={t("dashboard.myBookings")} className={className}>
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
  );
}
