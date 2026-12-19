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
import MyHistoryCard from "../components/dashboard/MyHistoryCard";
import { useAuth } from "../context/AuthContext";
import LateBookingsCard from "../components/dashboard/LateBookingCard";

export default function Dashboard() {
  const { t } = useTranslation();
  const { spaces } = useParking();
  const { isAdmin } = useAuth();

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
        {isAdmin && <VipPlatesCard />}
        {isAdmin && <LateBookingsCard />}
        <AiSuggestionCard />
      </div>
      {isAdmin ? <TrafficLogCard /> : <MyHistoryCard />}
    </div>
  );
}
