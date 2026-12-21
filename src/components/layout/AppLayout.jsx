import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuMenu } from "react-icons/lu";
import Sidebar from "./Sidebar.jsx";
import Logo from "./Logo.jsx";
import LoginModal from "../auth/LoginModal.jsx";
import MyBookingsModal from "../dashboard/MyBookingsModal.jsx";

export default function AppLayout() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-20 flex items-center gap-3 bg-side px-4 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t("nav.open")}
            aria-expanded={menuOpen}
            aria-controls="app-sidebar"
            className="flex size-11 items-center justify-center rounded-lg text-white hover:bg-white/15 focus-visible:outline-white"
          >
            <LuMenu aria-hidden="true" size={22} />
          </button>
          <Logo />
        </div>

        <main
          key={pathname}
          className="mx-auto flex max-w-350 flex-col gap-6 px-4 pt-6 pb-12 sm:px-8 lg:pt-8"
        >
          <Outlet />
        </main>
      </div>
      <LoginModal />
      <MyBookingsModal />
    </div>
  );
}
