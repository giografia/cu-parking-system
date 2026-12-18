import { useTranslation } from "react-i18next";
import { LuLanguages, LuMoon, LuSun } from "react-icons/lu";
import SearchBox from "./SearchBox.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import UserButton from "../auth/UserButton.jsx";

const controlClass =
  "flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-fg transition duration-150 hover:border-brand hover:bg-fg/5 active:scale-95";

export default function PageHeader({ title, subtitle }) {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const otherLang = i18n.language === "ka" ? "en" : "ka";

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchBox />

        <button
          type="button"
          onClick={() => i18n.changeLanguage(otherLang)}
          aria-label={t("topbar.language")}
          className={`${controlClass} px-3.5 text-sm font-semibold`}
        >
          <LuLanguages aria-hidden="true" size={18} />
          <span lang={otherLang}>{t("topbar.otherLang")}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            isDark ? t("topbar.themeToLight") : t("topbar.themeToDark")
          }
          className={`${controlClass} w-11`}
        >
          {isDark ? (
            <LuSun aria-hidden="true" size={20} />
          ) : (
            <LuMoon aria-hidden="true" size={20} />
          )}
        </button>
        <UserButton />
      </div>
    </header>
  );
}
