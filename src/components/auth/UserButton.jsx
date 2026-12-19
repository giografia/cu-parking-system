import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuLogIn,
  LuLogOut,
  LuShieldCheck,
  LuUser,
  LuCalendarCheck,
  LuBell,
  LuSettings,
  LuUsers,
  LuCircleHelp,
} from "react-icons/lu";
import { useAuth } from "../../context/AuthContext";
import { useParking } from "../../context/ParkingContext";

// demo menu: items don't do anything yet
const MENU = [
  [
    { key: "profile", icon: LuUser },
    { key: "bookings", icon: LuCalendarCheck },
    { key: "notifications", icon: LuBell },
  ],
  [
    { key: "settings", icon: LuSettings },
    { key: "users", icon: LuUsers, adminOnly: true },
  ],
  [{ key: "help", icon: LuCircleHelp }],
];

// "testemail@cu.edu.ge" -> "TE"
function initials(email) {
  const name = email.split("@")[0];
  const parts = name.split(/[._-]+/).filter(Boolean);
  const letters =
    parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}

function Avatar({ email, className = "" }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-brand font-semibold text-on-brand ${className}`}
    >
      {initials(email)}
    </span>
  );
}

export default function UserButton() {
  const { t } = useTranslation();
  const { user, isAdmin, openLogin, signOut } = useAuth();
  const { openBookings } = useParking();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  //close on outside click or Esc
  useEffect(() => {
    if (!open) return;
    function onClick(e) {
      if (!ref.current?.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) {
    return (
      <button
        onClick={openLogin}
        className="flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-on-brand transition hover:opacity-90"
      >
        <LuLogIn size={16} /> {t("auth.login")}
      </button>
    );
  }

  const groups = MENU.map((group) =>
    group.filter((item) => !item.adminOnly || isAdmin),
  ).filter((group) => group.length > 0);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t("auth.account")}
        aria-expanded={open}
        className="rounded-xl transition hover:ring-4 hover:ring-brand/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/40"
      >
        <Avatar email={user.email} className="size-11 rounded-xl text-sm" />
      </button>

      {/* always rendered so it can animate open AND closed */}
      <div
        inert={!open}
        className={`absolute right-0 top-full z-40 mt-2 w-72 origin-top-right rounded-2xl border border-line bg-surface p-1.5 shadow-xl transition duration-150 ease-out ${
          open
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {/*inner card */}
        <div className="overflow-hidden rounded-xl border border-line bg-soft shadow-sm">
          {/*header */}
          <div className="flex items-center gap-3 p-3">
            <div className="relative">
              <Avatar
                email={user.email}
                className="size-10 rounded-lg text-sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-free-fg ring-2 ring-soft" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-fg">
                {user.email.split("@")[0]}
              </p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>

            {isAdmin ? (
              <span className="flex items-center gap-1 rounded-md bg-brand px-2 py-1 text-xs font-semibold text-on-brand">
                <LuShieldCheck size={13} /> {t("auth.roleAdmin")}
              </span>
            ) : (
              <span className="rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-muted">
                {t("auth.roleUser")}
              </span>
            )}
          </div>

          {/*menu groups */}
          {groups.map((group, i) => (
            <div key={i} className="border-t border-line p-1.5">
              {group.map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => {
                    setOpen(false);
                    if (key === "bookings") openBookings(); //the other items are still demo
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-fg transition hover:bg-surface"
                >
                  <Icon size={17} className="text-muted" />
                  {t(`auth.menu.${key}`)}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/*footer */}
        <div className="flex items-center justify-between px-2 pb-0.5 pt-2">
          <span className="text-xs text-muted">CU Parking v1.0</span>
          <button
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-soft px-3 py-1.5 text-sm font-medium text-fg transition hover:border-danger hover:text-danger"
          >
            <LuLogOut size={14} />
            {t("auth.logout")}
          </button>
        </div>
      </div>
    </div>
  );
}
