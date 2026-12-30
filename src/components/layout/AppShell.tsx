"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, Search, Wrench, X } from "lucide-react";
import { getSession, logoutUser } from "@/app/actions/authActions";
import { getAppStatus } from "@/app/actions/settingsActions";
import { BOTTOM_NAV, getNavGroups, isActivePath, type NavItem } from "@/constants/navigation";
import Logo from "@/components/layout/Logo";
import QuickSearch, { openQuickSearch } from "@/components/layout/QuickSearch";
import IconButton from "@/components/ui/IconButton";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { formatLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;

// Icon buttons on the dark green menu, in both themes
const ON_GREEN = "bg-white/10 dark:bg-white/10 border-transparent dark:border-transparent hover:border-white/30 dark:hover:border-white/30 text-white dark:text-white";

const isAuthPage = (path: string) => path.startsWith("/login") || path.startsWith("/register-user");

function SideLink({ item, pathname, onClick }: { item: NavItem; pathname: string; onClick?: () => void }) {
  const active = isActivePath(item.href, pathname);
  return (
    <Link
      href={item.href}
      prefetch={false}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-3 min-h-11 px-3 rounded-xl text-base transition",
        active
          ? "bg-white/12 text-white font-semibold [&>svg]:text-gold before:absolute before:left-0 before:inset-y-2.5 before:w-1 before:rounded-full before:bg-gold"
          : "text-green-100/80 hover:bg-white/8 hover:text-white"
      )}
    >
      <item.icon className="w-5 h-5 shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function NavGroups({ session, pathname, onNavigate }: { session: Session; pathname: string; onNavigate?: () => void }) {
  return getNavGroups(session).map((group) => (
    <div key={group.title}>
      {group.title && <p className="mb-1 px-3 text-sm text-green-200/60">{group.title}</p>}
      <div className="space-y-0.5">
        {group.items.map((item) => (
          <SideLink key={item.href} item={item} pathname={pathname} onClick={onNavigate} />
        ))}
      </div>
    </div>
  ));
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Logging in does not reload the page, so look again while nobody is known
  const authPage = isAuthPage(pathname);
  const known = Boolean(session);
  useEffect(() => {
    if (!known && !authPage) getSession().then(setSession);
  }, [known, authPage, pathname]);

  // Maintenance mode can start while the app is open, so look at every page change
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    getAppStatus().then((status) => setClosed(status.closed), () => {});
  }, [pathname]);

  const handleLogout = async () => {
    await logoutUser();
    window.location.href = "/login";
  };

  if (closed && !authPage) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-5 bg-gray-50 dark:bg-gray-950">
        <EmptyState icon={Wrench} title="Closed for maintenance">
          <p>The app will be back soon.</p>
          <a href="/login" className="mt-4 inline-flex items-center min-h-11 px-4 font-semibold text-green-700 dark:text-green-400">
            Super admin login
          </a>
        </EmptyState>
      </main>
    );
  }

  const showNav = Boolean(session) && !authPage;
  const user = session && (
    <div className="min-w-0 flex-1">
      <p className="text-base font-semibold text-white truncate">{session.name}</p>
      <p className="text-sm text-green-200/70 truncate">
        {session.role === "USER" ? "Volunteer" : formatLabel(session.role)}
      </p>
    </div>
  );

  return (
    <div className={cn("min-h-dvh", showNav && "has-bottom-nav")}>
      {showNav && session && (
        <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col hero print:hidden">
          <div className="px-5 pt-5 flex items-center gap-3">
            <Logo />
            <div className="min-w-0">
              <p className="text-lg font-semibold leading-tight">Anwarul Quran</p>
              <p className="text-sm text-green-200/70">Baitulmal</p>
            </div>
          </div>
          <button
            type="button"
            onClick={openQuickSearch}
            className="mx-3 my-4 min-h-11 px-3 flex items-center gap-3 rounded-xl bg-black/20 border border-white/10 dark:border-white/10 text-base text-green-100/80 hover:border-white/30 transition"
          >
            <Search className="w-5 h-5" />
            <span className="flex-1 text-left">Quick search</span>
            <kbd className="px-1.5 rounded-md bg-white/10 font-sans text-sm">Ctrl K</kbd>
          </button>
          <nav aria-label="Main menu" className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
            <NavGroups session={session} pathname={pathname} />
          </nav>
          <div className="flex items-center gap-2 p-4 border-t border-white/10 dark:border-white/10">
            {user}
            <ThemeToggle className={ON_GREEN} />
            <IconButton icon={LogOut} label="Logout" className={ON_GREEN} onClick={handleLogout} />
          </div>
        </aside>
      )}

      <div className={cn(showNav && "lg:pl-64")}>
        <div
          className={cn(
            "min-h-dvh bg-gray-50 dark:bg-gray-950",
            showNav && "pb-(--bottom-nav)"
          )}
        >
          {children}
        </div>
      </div>

      {showNav && session && (
        <nav
          aria-label="Quick menu"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-(--bottom-nav) pb-[env(safe-area-inset-bottom)] grid grid-cols-5 bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 print:hidden"
        >
          {BOTTOM_NAV.map((item) => {
            const active = isActivePath(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 text-xs font-medium",
                  active ? "text-green-800 dark:text-green-300 font-semibold" : "text-gray-500 dark:text-gray-400"
                )}
              >
                <span className={cn("px-4 py-1 rounded-full", "transition-colors", active && "bg-green-700 text-white")}>
                  <item.icon className="w-5 h-5" />
                </span>
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-gray-500 dark:text-gray-400"
          >
            <span className="px-4 py-1">
              <Menu className="w-5 h-5" />
            </span>
            Menu
          </button>
        </nav>
      )}

      {showNav && session && <QuickSearch session={session} />}

      {session && (
        <Modal open={menuOpen} onClose={() => setMenuOpen(false)} label="Menu" layout="panel" className="hero bg-green-950 dark:bg-green-950">
          <div className="flex items-center gap-2 p-4 border-b border-white/10 dark:border-white/10">
            {user}
            <IconButton
              icon={Search}
              label="Quick search"
              className={ON_GREEN}
              onClick={() => {
                setMenuOpen(false);
                openQuickSearch();
              }}
            />
            <IconButton icon={LogOut} label="Logout" className={ON_GREEN} onClick={handleLogout} />
            <IconButton icon={X} label="Close menu" className={ON_GREEN} onClick={() => setMenuOpen(false)} />
          </div>
          <nav aria-label="All screens" className="flex-1 overflow-y-auto p-3 pb-8 space-y-5">
            <NavGroups session={session} pathname={pathname} onNavigate={() => setMenuOpen(false)} />
          </nav>
        </Modal>
      )}
    </div>
  );
}
