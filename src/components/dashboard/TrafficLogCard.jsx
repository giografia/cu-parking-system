import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Card from "../ui/Card";
import TrafficTable from "../traffic/TrafficTable";
import { useParking } from "../../context/ParkingContext";

export default function TrafficLogCard() {
  const { t } = useTranslation();
  const { log } = useParking();

  return (
    <Card
      title={t("log.title")}
      action={
        <Link
          to="/traffic"
          className="flex min-h-9 items-center rounded-md px-2 text-sm font-semibold text-brand hover:underline"
        >
          {t("log.openFull")}
        </Link>
      }
    >
      <TrafficTable rows={log.slice(0, 6)} />
    </Card>
  );
}
