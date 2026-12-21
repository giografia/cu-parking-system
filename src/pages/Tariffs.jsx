import { useTranslation } from "react-i18next";
import PageHeader from "../components/layout/PageHeader";
import TariffCards from "../components/tariffs/TariffCards";
import DayTimeline from "../components/tariffs/DayTimeline";
import FeeCalculator from "../components/tariffs/FeeCalculator";

export default function Tariffs() {
  const { t } = useTranslation();

  return (
    <>
      <PageHeader
        title={t("tariffsPage.title")}
        subtitle={t("tariffsPage.subtitle")}
      />
      <TariffCards />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <DayTimeline />
        <FeeCalculator />
      </div>
    </>
  );
}
