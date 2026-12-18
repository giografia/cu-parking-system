import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuX } from "react-icons/lu";
import { NAV_ITEMS } from "./navItems.js";
import Logo from "./Logo.jsx";
import { useParking } from "../../context/ParkingContext.jsx";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Sidebar({ open, onClose }) {
  const { t } = useTranslation();
  const { spaces, lotId } = useParking();
  const lotCount = spaces.filter((s) => s.lotId === lotId).length;
  const { pathname } = useLocation();
  const onSpaces = pathname === "/spaces";
  const { isAdmin } = useAuth();
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside
      id="app-sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-62 flex-col gap-6 bg-side p-4 text-white transition-[transform,visibility] duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 ${
        open ? "translate-x-0" : "max-lg:invisible max-lg:-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          aria-label={t("nav.close")}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/15 lg:hidden"
        >
          <LuX aria-hidden="true" size={22} />
        </button>
      </div>

      <nav aria-label={t("nav.main")} className="flex flex-col gap-1">
        {items.map(({ to, key, icon: Icon, end }) => (
          <NavLink
            key={key}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition duration-150 active:scale-[0.98] ${
                isActive
                  ? "bg-white/20 font-bold"
                  : "font-medium hover:bg-white/10"
              }`
            }
          >
            <Icon aria-hidden="true" size={20} />
            <span>{t(`nav.${key}`)}</span>
          </NavLink>
        ))}
      </nav>

      {onSpaces && (
        <p className="mt-auto text-xs">
          {t("sidebar.lotInfo", { id: lotId, count: lotCount })}
        </p>
      )}
    </aside>
  );
}
