import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { TARIFFS, OPEN_HOUR, CLOSE_HOUR } from "../../data/tariffs";

//closed hours are hatched, like a no-parking box painted on the road
const HATCH = {
  backgroundImage:
    "repeating-linear-gradient(135deg, var(--c-line) 0 2px, transparent 2px 9px)",
};
const COLORS = { day: "bg-brand", evening: "bg-evening" };
const pct = (hours) => `${(hours / 24) * 100}%`;
const pad = (n) => String(n).padStart(2, "0");

export default function DayTimeline() {
  const { t } = useTranslation();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const nowHours = now.getHours() + now.getMinutes() / 60;
  const nowLabel = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const segments = [
    { id: "closed", start: 0, end: OPEN_HOUR },
    ...TARIFFS,
    { id: "closed", start: CLOSE_HOUR, end: 24 },
  ];

  return (
    <Card title={t("tariffsPage.timelineTitle")}>
      <div className="relative pt-9">
        {/*now marker, in road-paint yellow */}
        <div
          className="absolute top-0 bottom-0 z-10 flex -translate-x-1/2 flex-col items-center"
          style={{ left: pct(nowHours) }}
        >
          <span className="rounded-[4px] bg-accent px-1.5 text-[13px] leading-6 font-semibold whitespace-nowrap text-on-accent tabular">
            {t("tariffsPage.now")} {nowLabel}
          </span>
          <span className="w-[3px] flex-1 bg-accent" />
        </div>

        <div className="flex h-14 overflow-hidden rounded-md border border-line">
          {segments.map((s, i) => (
            <div
              key={i}
              title={t(`tariffsPage.${s.id}`)}
              className={`flex items-center overflow-hidden border-r-2 border-surface px-3 last:border-r-0 ${COLORS[s.id] ?? "bg-page"}`}
              style={{
                width: pct(s.end - s.start),
                ...(s.id === "closed" ? HATCH : {}),
              }}
            >
              {s.id !== "closed" && (
                <span className="truncate text-sm font-semibold text-white">
                  {t(`tariffsPage.${s.id}`)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/*ruler: a tick every hour, a label every three */}
      <div aria-hidden="true" className="relative -mt-2 h-8">
        {Array.from({ length: 25 }, (_, h) => (
          <span
            key={h}
            className={`absolute top-0 w-px ${h % 3 === 0 ? "h-2.5 bg-muted" : "h-1.5 bg-line"}`}
            style={{ left: pct(h) }}
          />
        ))}
        {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
          <span
            key={h}
            className="absolute top-3 -translate-x-1/2 text-[13px] text-muted tabular first:translate-x-0 last:-translate-x-full"
            style={{ left: pct(h) }}
          >
            {pad(h)}:00
          </span>
        ))}
      </div>

      <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
        {["day", "evening", "closed"].map((id) => (
          <li key={id} className="flex items-center gap-2">
            <span
              className={`size-3.5 rounded-[3px] border border-line ${COLORS[id] ?? "bg-page"}`}
              style={id === "closed" ? HATCH : undefined}
            />
            {t(`tariffsPage.${id}`)}
          </li>
        ))}
      </ul>
    </Card>
  );
}
