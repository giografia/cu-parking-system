import { useTranslation } from "react-i18next";
import PageHeader from "../components/layout/PageHeader";
import StatCards from "../components/dashboard/StatCards";
import OccupancyCard from "../components/dashboard/OccupancyCard";
import TariffsCard from "../components/dashboard/TariffsCard";
import AiSuggestionCard from "../components/dashboard/AiSuggestionCard";
import TrafficLogCard from "../components/dashboard/TrafficLogCard";
import { useParking } from "../context/ParkingContext";
import MyBookingsCard from "../components/dashboard/MyBookingsCard";
import VipPlatesCard from "../components/dashboard/VipPlatesCard";

export default function Dashboard() {
  const { t } = useTranslation();
  const { spaces } = useParking();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t("dashboard.title")}
        subtitle={t("dashboard.subtitle")}
      />
      <StatCards spaces={spaces} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
        <OccupancyCard spaces={spaces} />
        <TariffsCard />
        <MyBookingsCard />
        <VipPlatesCard />
        <AiSuggestionCard />
      </div>
      <TrafficLogCard />
    </div>
  );
}
