import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { TARIFFS, OPEN_HOUR, CLOSE_HOUR } from "../../data/tariffs";

const COLORS = { day: "bg-brand", evening: "bg-accent" };
const pct = (hours) => `${(hours / 24) * 100}%`;

export default function DayTimeline() {
  const { t } = useTranslation();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const nowHours = now.getHours() + now.getMinutes() / 60;

  const segments = [
    { id: "closed", start: 0, end: OPEN_HOUR },
    ...TARIFFS,
    { id: "closed", start: CLOSE_HOUR, end: 24 },
  ];

  return (
    <Card title={t("tariffsPage.timelineTitle")}>
      <div className="relative pt-7">
        {/*now marker */}
        <div
          className="absolute top-0 bottom-0 flex -translate-x-1/2 flex-col items-center"
          style={{ left: pct(nowHours) }}
        >
          <span className="rounded-md bg-fg px-1.5 py-0.5 text-[10px] font-bold text-page">
            {t("tariffsPage.now")}
          </span>
          <span className="w-0.5 flex-1 bg-fg" />
        </div>

        <div className="flex h-10 overflow-hidden rounded-xl">
          {segments.map((s, i) => (
            <div
              key={i}
              title={t(`tariffsPage.${s.id}`)}
              className={`${COLORS[s.id] ?? "bg-track"} border-r border-surface last:border-r-0`}
              style={{ width: pct(s.end - s.start) }}
            />
          ))}
        </div>
      </div>

      {/*hour labels */}
      <div className="relative mt-2 h-4 text-[11px] font-semibold text-muted">
        {[0, 6, 12, 18, 24].map((h) => (
          <span
            key={h}
            className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
            style={{ left: pct(h) }}
          >
            {String(h).padStart(2, "0")}:00
          </span>
        ))}
      </div>

      {/*legend */}
      <div className="mt-auto flex flex-wrap gap-4 pt-4 text-xs font-semibold text-muted">
        {["day", "evening", "closed"].map((id) => (
          <span key={id} className="flex items-center gap-2">
            <span className={`size-3 rounded ${COLORS[id] ?? "bg-track"}`} />
            {t(`tariffsPage.${id}`)}
          </span>
        ))}
      </div>
    </Card>
  );
}
