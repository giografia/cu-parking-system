import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../components/ui/Card";
import LogEventForm from "../components/traffic/LogEventForm";
import TrafficTable from "../components/traffic/TrafficTable";
import { useParking } from "../context/ParkingContext";
import PageHeader from "../components/layout/PageHeader";
import { useSearchParams } from "react-router-dom";
import { LuX } from "react-icons/lu";

const FILTERS = [
  { id: "all", key: "traffic.all" },
  { id: "entry", key: "traffic.entries" },
  { id: "exit", key: "traffic.exits" },
];

export default function Traffic() {
  const { t } = useTranslation();
  const { log } = useParking();
  const [filter, setFilter] = useState("all");

  const [params, setParams] = useSearchParams();
  const plate = params.get("plate"); //set by the search box

  let rows = filter === "all" ? log : log.filter((r) => r.event === filter);
  if (plate) rows = rows.filter((r) => r.plate === plate);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t("traffic.title")} subtitle={t("traffic.subtitle")} />

      <div className="grid gap-x-3 gap-y-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="self-start">
          <LogEventForm />
        </div>

        <Card title={t("traffic.logTitle")}>
          <div className="mb-3 flex flex-wrap items-center gap-1">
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
            {plate && (
              <button
                onClick={() => setParams({})}
                aria-label={t("traffic.clearPlate")}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1.5 text-xs font-bold tracking-wide text-brand transition hover:bg-brand/25"
              >
                {plate}
                <LuX aria-hidden="true" size={14} />
              </button>
            )}
          </div>
          <TrafficTable rows={rows} />
        </Card>
      </div>
    </div>
  );
}
