import { useTranslation } from "react-i18next";
import Card from "../ui/Card";

export default function OccupancyCard({ spaces }) {
  const { t } = useTranslation();
  const used = spaces.filter(
    (s) => s.status === "occupied" || s.status === "booked",
  ).length;
  const pct = Math.round((used / spaces.length) * 100);

  return (
    <Card title={t("dashboard.occupancy")}>
      <div className="text-[40px] font-bold leading-none">{pct}%</div>
      <div className="h-3 overflow-hidden rounded-md bg-track">
        <div
          className="h-full rounded-md bg-brand transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-[13px] text-muted">
        {t("dashboard.occupancySub", { used, total: spaces.length })}
      </p>
    </Card>
  );
}
