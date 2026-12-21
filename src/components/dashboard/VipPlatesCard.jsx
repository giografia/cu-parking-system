import { useTranslation } from "react-i18next";
import { LuCrown } from "react-icons/lu";
import Card from "../ui/Card";
import Plate from "../ui/Plate";
import { VIP_PLATES } from "../../data/vipPlates";

export default function VipPlatesCard() {
  const { t } = useTranslation();

  return (
    <Card
      title={t("dashboard.vipTitle")}
      icon={<LuCrown aria-hidden="true" className="size-5 text-vip-fg" />}
    >
      <p className="-mt-2 text-sm text-muted">{t("dashboard.vipHint")}</p>
      <ul className="flex flex-wrap gap-2.5">
        {VIP_PLATES.map((plate) => (
          <li key={plate}>
            <Plate plate={plate} size="md" />
          </li>
        ))}
      </ul>
    </Card>
  );
}
