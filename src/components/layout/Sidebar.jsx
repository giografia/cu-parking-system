import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuX } from "react-icons/lu";
import { NAV_ITEMS } from "./navItems.js";
import Logo from "./Logo.jsx";
import { useParking } from "../../context/ParkingContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Sidebar({ open, onClose }) {
  const { t } = useTranslation();
  const { spaces, lotId } = useParking();
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const free = spaces.filter((s) => s.status === "free").length;
  const lotCount = spaces.filter((s) => s.lotId === lotId).length;

  return (
    <aside
      id="app-sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-side text-white transition-[transform,visibility] duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 ${
        open ? "translate-x-0" : "max-lg:invisible max-lg:-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-5 pt-5 pb-7">
        <Logo onClick={onClose} />
        <button
          type="button"
          onClick={onClose}
          aria-label={t("nav.close")}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/15 lg:hidden"
        >
          <LuX aria-hidden="true" size={22} />
        </button>
      </div>

      <nav aria-label={t("nav.main")} className="flex flex-col gap-1 px-3">
        {items.map(({ to, key, icon: Icon, end }) => (
          <NavLink
            key={key}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors focus-visible:outline-white ${
                isActive
                  ? "bg-white font-semibold text-[#174b85]"
                  : "font-medium text-white/85 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon aria-hidden="true" size={19} />
            <span>{t(`nav.${key}`)}</span>
          </NavLink>
        ))}
      </nav>

      {/*a small "free now" sign at the foot of the sidebar */}
      <div className="mt-auto border-t border-white/15 px-5 py-5">
        <p className="flex items-baseline gap-2">
          <span className="font-display text-[40px] leading-none font-semibold tabular">
            {free}
          </span>
          <span className="text-[15px] text-white/85">
            {t("sidebar.freeNow", { count: free })}
          </span>
        </p>
        {pathname === "/spaces" && (
          <p className="mt-2 text-[13px] text-white/70">
            {t("sidebar.lotInfo", { id: lotId, count: lotCount })}
          </p>
        )}
      </div>
    </aside>
  );
}
