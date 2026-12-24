import { useTranslation } from "react-i18next";
import PageHeader from "../components/layout/PageHeader";
import GuidanceBoard from "../components/dashboard/GuidanceBoard";
import TariffsCard from "../components/dashboard/TariffsCard";
import TrafficLogCard from "../components/dashboard/TrafficLogCard";
import MyBookingsCard from "../components/dashboard/MyBookingsCard";
import VipPlatesCard from "../components/dashboard/VipPlatesCard";
import MyHistoryCard from "../components/dashboard/MyHistoryCard";
import LateBookingsCard from "../components/dashboard/LateBookingCard";
import { useParking } from "../context/ParkingContext";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { t } = useTranslation();
  const { spaces } = useParking();
  const { isAdmin } = useAuth();

  return (
    <>
      <PageHeader
        title={t("dashboard.title")}
        subtitle={t("dashboard.subtitle")}
      />

      {/*one shared grid, so cards on the left line up with the ones on the right */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="grid grid-cols-1 md:col-span-2 xl:col-span-1 xl:row-span-2">
          <GuidanceBoard spaces={spaces} />
        </div>
        {isAdmin && (
          <div className="grid grid-cols-1 md:col-span-2 xl:col-span-1 xl:col-start-1 xl:row-start-3">
            <LateBookingsCard />
          </div>
        )}
        <MyBookingsCard />
        <TariffsCard />
        {isAdmin && <VipPlatesCard />}
      </div>

      {isAdmin ? <TrafficLogCard /> : <MyHistoryCard />}
    </>
  );
}
