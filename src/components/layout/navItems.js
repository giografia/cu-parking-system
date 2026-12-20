import {
  LuLayoutDashboard,
  LuListOrdered,
  LuMapPin,
  LuTag,
  LuBot,
} from "react-icons/lu";

export const NAV_ITEMS = [
  { to: "/", key: "dashboard", icon: LuLayoutDashboard, end: true },
  { to: "/spaces", key: "spaces", icon: LuMapPin },
  { to: "/traffic", key: "traffic", icon: LuListOrdered, adminOnly: true },
  { to: "/tariffs", key: "tariffs", icon: LuTag },
  { to: "/ai", key: "ai", icon: LuBot },
];
