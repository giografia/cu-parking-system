import { useTranslation } from "react-i18next";
import { LuLanguages, LuMoon, LuSearch, LuSun } from "react-icons/lu";
import { useTheme } from "../../context/ThemeContext.jsx";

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
        <div className="relative flex items-center">
          <LuSearch
            aria-hidden="true"
            size={18}
            className="pointer-events-none absolute left-3 text-muted"
          />
          <input
            type="search"
            aria-label={t("topbar.search")}
            placeholder={t("topbar.search")}
            className="h-11 w-full min-w-0 rounded-xl border border-line bg-surface pr-3 pl-10 text-sm text-fg placeholder:text-muted sm:w-56 transition duration-150 hover:border-brand focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
          />
        </div>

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
      </div>
    </header>
  );
}
