import { useTranslation } from "react-i18next";
import { LuFlaskConical } from "react-icons/lu";

//marks anything that's simulated/fake data
export default function SimBadge({ label, title, className = "" }) {
  const { t } = useTranslation();

  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-dashed border-muted/50 px-1.5 text-xs leading-5 font-medium text-muted ${className}`}
    >
      <LuFlaskConical aria-hidden="true" className="size-3" />
      {label ?? t("sim.badge")}
    </span>
  );
}
