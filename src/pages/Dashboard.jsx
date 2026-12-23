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

      {/*two independent columns, so a short panel never leaves a gap */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <GuidanceBoard spaces={spaces} />
          {isAdmin && <LateBookingsCard />}
        </div>
        <div className="grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-1">
          <MyBookingsCard />
          <TariffsCard />
          {isAdmin && <VipPlatesCard />}
        </div>
      </div>

      {isAdmin ? <TrafficLogCard /> : <MyHistoryCard />}
    </>
  );
}
