import { useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../components/ui/Card";
import LogEventForm from "../components/traffic/LogEventForm";
import TrafficTable from "../components/traffic/TrafficTable";
import { useParking } from "../context/ParkingContext";
import PageHeader from "../components/layout/PageHeader";
import { useSearchParams } from "react-router-dom";
import { LuX } from "react-icons/lu";
import Plate from "../components/ui/Plate";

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
    <>
      <PageHeader title={t("traffic.title")} subtitle={t("traffic.subtitle")} />

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <LogEventForm />

        <Card
          title={t("traffic.logTitle")}
          action={
            <span className="text-sm text-muted tabular">
              {t("traffic.rows", { count: rows.length })}
            </span>
          }
        >
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label={t("traffic.filter")}
              className="flex gap-1 rounded-lg bg-page p-1"
            >
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-9 rounded-md px-3.5 text-[15px] font-medium transition-colors ${
                    filter === f.id
                      ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
                      : "text-muted hover:text-fg"
                  }`}
                >
                  {t(f.key)}
                </button>
              ))}
            </div>
            {plate && (
              <button
                type="button"
                onClick={() => setParams({})}
                aria-label={t("traffic.clearPlate")}
                className="flex min-h-10 items-center gap-2 rounded-lg border border-line px-2 text-muted hover:border-brand hover:text-fg"
              >
                <Plate plate={plate} />
                <LuX aria-hidden="true" size={16} />
              </button>
            )}
          </div>
          <TrafficTable rows={rows} />
        </Card>
      </div>
    </>
  );
}
