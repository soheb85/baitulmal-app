import {
  Activity, Database, FileText, Filter, Home, IndianRupee, ListOrdered, Package, ScanSearch,
  ShieldCheck, UserCheck, UserPlus, Users, Wrench, BadgeCheck, type LucideIcon,
} from "lucide-react";

// Every screen in the menu, and who sees it. This only hides links: the server actions
// and layouts do the real permission checks.
export type NavSession = { role: string; hasCollectionAccess: boolean };

export type NavItem = { href: string; label: string; icon: LucideIcon; show?: (session: NavSession) => boolean };
export type NavGroup = { title: string; items: NavItem[] };

const isAdmin = (s: NavSession) => s.role === "ADMIN" || s.role === "SUPER_ADMIN";
const isSuperAdmin = (s: NavSession) => s.role === "SUPER_ADMIN";

const HOME: NavItem = { href: "/", label: "Home", icon: Home };
const CHECK_IN: NavItem = { href: "/distribution/check-in", label: "Check-In", icon: ShieldCheck };
const QUEUE: NavItem = { href: "/distribution/live-queue", label: "Queue", icon: ListOrdered };
const FAMILIES: NavItem = { href: "/beneficiaries", label: "Families", icon: Users };

// The phone's bottom bar: the screens used on distribution day. "Menu" opens the rest.
export const BOTTOM_NAV = [HOME, CHECK_IN, QUEUE, FAMILIES];

const NAV_GROUPS: NavGroup[] = [
  { title: "", items: [HOME] },
  { title: "Distribution", items: [CHECK_IN, QUEUE] },
  {
    title: "Families",
    items: [
      FAMILIES,
      { href: "/register", label: "Register family", icon: UserPlus },
      { href: "/verify", label: "Verify", icon: BadgeCheck },
      { href: "/admin/master-search", label: "Master search", icon: ScanSearch, show: isAdmin },
      { href: "/admin/smart-explorer", label: "Smart explorer", icon: Filter, show: isAdmin },
    ],
  },
  {
    title: "Money and stock",
    items: [
      { href: "/admin/collections", label: "Collections", icon: IndianRupee, show: (s) => s.hasCollectionAccess },
      { href: "/admin/inventory", label: "Stock", icon: Package, show: isAdmin },
      { href: "/admin/reports", label: "Reports", icon: FileText, show: isAdmin },
    ],
  },
  {
    title: "Administration",
    items: [
      { href: "/admin/users", label: "Users", icon: UserCheck, show: isSuperAdmin },
      { href: "/admin/audit", label: "Audit log", icon: Activity, show: isSuperAdmin },
      { href: "/admin/advanced-tools", label: "Advanced tools", icon: Wrench, show: isSuperAdmin },
      { href: "/admin/migrate", label: "Database sync", icon: Database, show: isSuperAdmin },
    ],
  },
];

export const getNavGroups = (session: NavSession) =>
  NAV_GROUPS.map((group) => ({ ...group, items: group.items.filter((item) => !item.show || item.show(session)) })).filter(
    (group) => group.items.length > 0
  );

export const isActivePath = (href: string, pathname: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
