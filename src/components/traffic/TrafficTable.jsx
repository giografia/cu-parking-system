import { useTranslation } from "react-i18next";
import Pill from "../ui/Pill";
import { formatPrice } from "../../lib/tariff";
import SimBadge from "../ui/SimBadge";

const NOTE_VARIANT = {
  early: "info",
  onTime: "free",
  late: "booked",
  paid: "neutral",
  walkIn: "neutral",
  denied: "occupied",
  released: "neutral",
};

function noteText(note, t) {
  if (note.type === "paid")
    return t("log.paid", { amount: formatPrice(note.amount) });
  if (note.type === "released")
    return t(note.auto ? "log.releasedAuto" : "log.releasedManual", {
      risk: note.risk,
    });
  return t(`log.${note.type}`, { minutes: note.minutes });
}

export default function TrafficTable({ rows }) {
  const { t } = useTranslation();
  const th = "px-3 py-2 text-xs font-bold text-muted";
  const td = "px-3 py-2.5";

  if (rows.length === 0)
    return (
      <p className="py-6 text-center text-sm text-muted">
        {t("traffic.empty")}
      </p>
    );

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-130 text-left">
        <thead>
          <tr>
            <th className={th}>{t("log.time")}</th>
            <th className={th}>{t("log.plate")}</th>
            <th className={th}>{t("log.space")}</th>
            <th className={th}>{t("log.event")}</th>
            <th className={th}>{t("log.note")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id ?? row.plate + row.time}
              className="border-t border-line"
            >
              <td className={td}>{row.time}</td>
              <td className={`${td} font-bold tracking-wide`}>
                <span className="inline-flex items-center gap-2">
                  {row.plate}
                  {row.demo && <SimBadge label={t("sim.demo")} />}
                </span>
              </td>
              <td className={td}>{row.spaceId ?? "—"}</td>
              <td className={td}>{t(`log.${row.event}`)}</td>
              <td className={td}>
                <Pill variant={NOTE_VARIANT[row.note.type]}>
                  {noteText(row.note, t)}
                </Pill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
