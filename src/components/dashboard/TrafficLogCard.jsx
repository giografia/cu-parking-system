import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import TrafficTable from "../traffic/TrafficTable";
import { useParking } from "../../context/ParkingContext";

export default function TrafficLogCard() {
  const { t } = useTranslation();
  const { log } = useParking();

  return (
    <Card title={t("log.title")}>
      <TrafficTable rows={log.slice(0, 5)} />
    </Card>
  );
}
