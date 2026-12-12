import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { LuZap, LuArrowRight } from "react-icons/lu";
import Card from "../ui/Card";

export default function AiSuggestionCard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Card
      title={t("dashboard.aiTitle")}
      icon={<LuZap className="size-5 text-brand" />}
    >
      <p className="text-sm">{t("dashboard.aiText")}</p>
      <button
        onClick={() => navigate("/spaces")}
        className="group flex min-h-11 items-center gap-2 self-start rounded-[10px] bg-brand px-4 text-sm font-bold text-on-brand
             transition duration-200 ease-out
             hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand/30
             active:translate-y-0 active:scale-95
             motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        {t("dashboard.aiButton")}
        <LuArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
      </button>
    </Card>
  );
}
