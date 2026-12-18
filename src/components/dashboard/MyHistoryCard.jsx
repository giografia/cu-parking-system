import { useTranslation } from "react-i18next";
import { LuLogIn } from "react-icons/lu";
import Card from "../ui/Card";
import TrafficTable from "../traffic/TrafficTable";
import { useParking } from "../../context/ParkingContext";
import { useAuth } from "../../context/AuthContext";
import { normalizePlate } from "../../lib/plates";

export default function MyHistoryCard() {
  const { t } = useTranslation();
  const { user, openLogin } = useAuth();
  const { log, myBookings } = useParking();

  //plates the user booked with -> their rows in the traffic log
  const myPlates = new Set(myBookings.map((b) => normalizePlate(b.plate)));
  const rows = log.filter((row) => myPlates.has(normalizePlate(row.plate)));

  return (
    <Card title={t("dashboard.historyTitle")}>
      {!user ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted">{t("dashboard.historyLogin")}</p>
          <button
            onClick={openLogin}
            className="flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-on-brand transition hover:opacity-90"
          >
            <LuLogIn size={16} /> {t("auth.login")}
          </button>
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted">{t("dashboard.noHistory")}</p>
      ) : (
        <TrafficTable rows={rows.slice(0, 5)} />
      )}
    </Card>
  );
}
