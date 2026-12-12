import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import Pill from "../ui/Pill";
import { TRAFFIC_LOG } from "../../data/trafficLog";
import { formatPrice } from "../../lib/tariff";

const NOTE_VARIANT = {
  early: "info",
  onTime: "free",
  late: "booked",
  paid: "neutral",
};

function noteText(note, t) {
  if (note.type === "paid")
    return t("log.paid", { amount: formatPrice(note.amount) });
  return t(`log.${note.type}`, { minutes: note.minutes });
}

export default function TrafficLogCard() {
  const { t } = useTranslation();
  const th = "px-3 py-2 text-xs font-bold text-muted";
  const td = "px-3 py-3";

  return (
    <Card title={t("log.title")}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-130 text-left">
          <thead>
            <tr>
              <th className={th}>{t("log.plate")}</th>
              <th className={th}>{t("log.event")}</th>
              <th className={th}>{t("log.time")}</th>
              <th className={th}>{t("log.note")}</th>
            </tr>
          </thead>
          <tbody>
            {TRAFFIC_LOG.map((row) => (
              <tr key={row.plate + row.time} className="border-t border-line">
                <td className={`${td} font-bold tracking-wide`}>{row.plate}</td>
                <td className={td}>{t(`log.${row.event}`)}</td>
                <td className={td}>{row.time}</td>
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
    </Card>
  );
}
