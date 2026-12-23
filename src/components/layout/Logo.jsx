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
      className="flex items-center gap-3 rounded-lg focus-visible:outline-white"
    >
      {/*the logo file has a white ground, so it sits on a white tile */}
      <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[7px] bg-white p-1">
        <img src={logo} alt="" className="h-full w-full object-contain" />
      </span>
      <span className="leading-none text-white">
        <span className="block font-display text-[22px] font-semibold">
          {t("app.name")}
        </span>
        <span className="mt-1 block text-[13px] text-white/75">
          {t("app.university")}
        </span>
      </span>
    </Link>
  );
}
