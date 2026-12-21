import { useTranslation } from "react-i18next";
import { LuMoon, LuSun } from "react-icons/lu";
import SearchBox from "./SearchBox.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import UserButton from "../auth/UserButton.jsx";

const control =
  "flex h-11 items-center justify-center rounded-lg border border-line bg-surface text-fg transition-colors hover:border-brand hover:text-brand";

export default function PageHeader({ title, subtitle }) {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const otherLang = i18n.language === "ka" ? "en" : "ka";

  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="font-display text-[34px] leading-[1.05] font-semibold sm:text-[42px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 max-w-[60ch] text-[15px] text-muted">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <div className="min-w-0 flex-1 sm:flex-none">
          <SearchBox />
        </div>

        <button
          type="button"
          onClick={() => i18n.changeLanguage(otherLang)}
          aria-label={t("topbar.language")}
          className={`${control} px-3 text-sm font-semibold`}
        >
          <span lang={otherLang}>{t("topbar.otherLang")}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            isDark ? t("topbar.themeToLight") : t("topbar.themeToDark")
          }
          className={`${control} w-11`}
        >
          {isDark ? (
            <LuSun aria-hidden="true" size={19} />
          ) : (
            <LuMoon aria-hidden="true" size={19} />
          )}
        </button>
        <UserButton />
      </div>
    </header>
  );
}
