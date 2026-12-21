import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Plate from "../ui/Plate";
import { useParking } from "../../context/ParkingContext";

export default function MyBookingsCard() {
  const { t } = useTranslation();
  const { myActiveBookings, openBookings } = useParking();

  //earliest first
  const sorted = [...myActiveBookings].sort((a, b) =>
    a.from.localeCompare(b.from),
  );

  return (
    <Card
      title={t("dashboard.myBookings")}
      action={
        <button
          type="button"
          onClick={openBookings}
          className="min-h-9 rounded-md px-2 text-sm font-semibold text-brand hover:underline"
        >
          {t("dashboard.manageBookings")}
        </button>
      }
    >
      {sorted.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted">{t("dashboard.noBookings")}</p>
          <Link to="/spaces" className="btn btn-quiet">
            {t("dashboard.findSpace")}
          </Link>
        </div>
      ) : (
        <ul className="-my-1 flex flex-col">
          {sorted.map((b) => (
            <li
              key={b.id}
              className="flex items-center gap-4 border-b border-line py-3 last:border-b-0"
            >
              <span className="w-14 font-display text-[30px] leading-none font-semibold">
                {b.spaceId}
              </span>
              <span className="text-[15px] font-medium tabular">
                {b.from}–{b.to}
              </span>
              <span className="ml-auto">
                <Plate plate={b.plate} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
