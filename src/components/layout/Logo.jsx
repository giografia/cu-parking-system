import { useTranslation } from "react-i18next";
import logo from "../../assets/cu-logo.png";

export default function Logo() {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2.5">
      <img src={logo} alt="" className="h-10 w-auto" />
      <div className="leading-tight text-white">
        <div className="text-[15px] font-bold">{t("app.name")}</div>
        <div className="text-xs">{t("app.university")}</div>
      </div>
    </div>
  );
}
