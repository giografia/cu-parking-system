import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import logo from "../../assets/cu-logo.png";

export default function Logo({ onClick }) {
  const { t } = useTranslation();

  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label={`${t("app.name")} – ${t("nav.dashboard")}`}
      className="flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80"
    >
      <img src={logo} alt="" className="h-10 w-auto" />
      <div className="leading-tight text-white">
        <div className="text-[15px] font-bold">{t("app.name")}</div>
        <div className="text-xs">{t("app.university")}</div>
      </div>
    </Link>
  );
}
