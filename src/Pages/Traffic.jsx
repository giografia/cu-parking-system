import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../components/ui/Card";
import LogEventForm from "../components/traffic/LogEventForm";
import TrafficTable from "../components/traffic/TrafficTable";
import { useParking } from "../context/ParkingContext";
import PageHeader from "../components/layout/PageHeader";

const FILTERS = [
  { id: "all", key: "traffic.all" },
  { id: "entry", key: "traffic.entries" },
  { id: "exit", key: "traffic.exits" },
];

export default function Traffic() {
  const { t } = useTranslation();
  const { log } = useParking();
  const [filter, setFilter] = useState("all");

  const rows = filter === "all" ? log : log.filter((r) => r.event === filter);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t("traffic.title")} subtitle={t("traffic.subtitle")} />

      <div className="grid gap-x-3 gap-y-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="self-start">
          <LogEventForm />
        </div>

        <Card title={t("traffic.logTitle")}>
          <div className="mb-3 flex gap-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  filter === f.id
                    ? "bg-brand text-on-brand"
                    : "bg-soft text-muted hover:text-fg"
                }`}
              >
                {t(f.key)}
              </button>
            ))}
          </div>
          <TrafficTable rows={rows} />
        </Card>
      </div>
    </div>
  );
}
