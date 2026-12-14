import { useTranslation } from "react-i18next";
import { LuCrown } from "react-icons/lu";
import Card from "../ui/Card";
import { VIP_PLATES } from "../../data/vipPlates";

export default function VipPlatesCard() {
  const { t } = useTranslation();

  return (
    <Card
      title={t("dashboard.vipTitle")}
      icon={<LuCrown className="size-4.5 text-vip-fg" />}
    >
      <p className="text-xs text-muted">{t("dashboard.vipHint")}</p>
      <ul className="flex flex-wrap gap-2">
        {VIP_PLATES.map((plate) => (
          <li
            key={plate}
            className="rounded-lg border border-line bg-page px-2.5 py-1.5 font-mono text-sm font-bold tracking-wide"
          >
            {plate}
          </li>
        ))}
      </ul>
    </Card>
  );
}
