import { useTranslation } from "react-i18next";
import { LuArrowDownToLine, LuArrowUpFromLine, LuUndo2 } from "react-icons/lu";
import Pill from "../ui/Pill";
import Plate from "../ui/Plate";
import SimBadge from "../ui/SimBadge";
import { formatPrice } from "../../lib/tariff";

const NOTE_VARIANT = {
  early: "info",
  onTime: "free",
  late: "booked",
  paid: "neutral",
  walkIn: "neutral",
  denied: "occupied",
  released: "neutral",
  prepaid: "neutral",
  vip: "vip",
  overstay: "booked",
  earlyStay: "info",
  earlyOverstay: "booked",
  freeStay: "free",
};

const EVENT_ICON = {
  entry: LuArrowDownToLine,
  exit: LuArrowUpFromLine,
  released: LuUndo2,
};

function noteText(note, t) {
  if (note.type === "paid")
    return t("log.paid", { amount: formatPrice(note.amount) });
  if (["overstay", "earlyStay", "earlyOverstay"].includes(note.type))
    return t(`log.${note.type}`, {
      ...note,
      amount: formatPrice(note.amount),
    });
  if (note.type === "released")
    return t(note.auto ? "log.releasedAuto" : "log.releasedManual", {
      risk: note.risk,
    });
  return t(`log.${note.type}`, { minutes: note.minutes });
}

export default function TrafficTable({ rows }) {
  const { t } = useTranslation();
  const th = "px-3 pb-2.5 text-[13px] font-semibold text-muted";
  const td = "px-3 py-3";

  if (rows.length === 0)
    return (
      <p className="rounded-lg border border-dashed border-line py-8 text-center text-muted">
        {t("traffic.empty")}
      </p>
    );

  return (
    <div className="-mx-3 overflow-x-auto">
      <table className="w-full min-w-150 text-left text-[15px]">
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
          {rows.map((row) => {
            const Icon = EVENT_ICON[row.event];
            return (
              <tr
                key={row.id ?? row.plate + row.time}
                className="border-t border-line"
              >
                <td className={`${td} font-medium tabular`}>{row.time}</td>
                <td className={td}>
                  <span className="inline-flex items-center gap-2">
                    <Plate plate={row.plate} />
                    {row.demo && <SimBadge label={t("sim.demo")} />}
                  </span>
                </td>
                <td className={`${td} font-display text-lg font-semibold`}>
                  {row.spaceId ?? <span className="text-muted">—</span>}
                </td>
                <td className={td}>
                  <span className="inline-flex items-center gap-2">
                    {Icon && <Icon aria-hidden="true" className="text-muted" />}
                    {t(`log.${row.event}`)}
                  </span>
                </td>
                <td className={td}>
                  <Pill variant={NOTE_VARIANT[row.note.type]}>
                    {noteText(row.note, t)}
                  </Pill>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
