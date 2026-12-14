import { useTranslation } from "react-i18next";
import { LuFlaskConical } from "react-icons/lu";

//marks anything that's simulated/fake data
export default function SimBadge({ label, title, className = "" }) {
  const { t } = useTranslation();

  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border border-dashed border-muted/60 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted ${className}`}
    >
      <LuFlaskConical className="size-3" />
      {label ?? t("sim.badge")}
    </span>
  );
}
