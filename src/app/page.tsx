"use client";

import { useState, useEffect } from "react";
import { ListOrdered, Megaphone, Wrench, ShieldCheck, UserPlus, Users } from "lucide-react";
import Button from "@/components/ui/Button";
import MenuCard from "@/components/ui/MenuCard";
import PageBody from "@/components/ui/PageBody";
import Notice from "@/components/ui/Notice";
import Stat from "@/components/ui/Stat";
import { getNavGroups } from "@/constants/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getDashboardStats } from "@/app/actions/getDashboardStats";
import { getCycleStats } from "@/app/actions/getCycleStats";
import { getSession } from "@/app/actions/authActions";
import { getAppStatus } from "@/app/actions/settingsActions";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import NavigationLoader from "@/components/ui/NavigationLoader";
import { getPendingUsersCount } from "@/app/actions/userActions";

const DAILY = ["/distribution/check-in", "/distribution/live-queue", "/register", "/beneficiaries"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

export default function DashboardPage() {
  // Track if the page is doing its very first data load
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [stats, setStats] = useState<any>({
    total: 0,
    blacklisted: 0,
    newToday: 0,
    totalKitsAllTime: 0,
    distributedToday: 0,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [cycle, setCycle] = useState<any>({
    year1: 0,
    year2: 0,
    year3: 0,
    newlyVerified: 0,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [session, setSession] = useState<any>(null);

  const [status, setStatus] = useState<Awaited<ReturnType<typeof getAppStatus>> | null>(null);

  const { isNavigating, handleBack } = useBackNavigation();

  useEffect(() => {
    async function init() {
      // Start loading
      setIsInitialLoad(true);

      try {
        const [statsData, cycleData, sessionData, statusData] = await Promise.all([
          getDashboardStats(),
          getCycleStats(),
          getSession(),
          getAppStatus(),
        ]);

        setStats(statsData);
        setCycle(cycleData.stats);
        setSession(sessionData);
        setStatus(statusData);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        // Stop loading ONLY after all data is fully set in state
        setIsInitialLoad(false);
      }
    }
    init();
  }, []);

  const totalActive = (stats.total || 0) - (stats.blacklisted || 0);
  const getWidth = (count: number) =>
    totalActive > 0 ? (count / totalActive) * 100 : 0;

  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  const [pendingUserCount, setPendingUserCount] = useState(0);
  // Only fetch the count if the person logged in is actually a Super Admin
  useEffect(() => {
    if (isSuperAdmin) {
      const fetchCount = async () => {
        const res = await getPendingUsersCount();
        if (res.success) {
          setPendingUserCount(res.count);
        }
      };
      fetchCount();
    }
  }, [isSuperAdmin]);

  const cycleParts = [
    { label: "Year 1", value: cycle.year1, color: "bg-green-500" },
    { label: "Year 2", value: cycle.year2, color: "bg-blue-500" },
    { label: "Year 3", value: cycle.year3, color: "bg-purple-500" },
    { label: "New", value: cycle.newlyVerified, color: "bg-gray-300 dark:bg-gray-600" },
  ];

  // Block rendering until data is ready to prevent UI flashing ---
  if (isInitialLoad) return <NavigationLoader message="Syncing Dashboard..." />;
  
  // Show Loader if navigating away
  if (isNavigating) return <NavigationLoader message="Routing..." />;

  // The four daily screens have their own tiles; the rest comes from the same list as the menu
  const moreGroups = session
    ? getNavGroups(session)
        .map((group) => ({ ...group, items: group.items.filter((item) => item.href !== "/" && !DAILY.includes(item.href)) }))
        .filter((group) => group.items.length > 0)
    : [];

  return (
    <div className="w-full min-h-dvh animate-in fade-in">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 lg:px-8 py-3 bg-gray-50/95 dark:bg-gray-950/95 backdrop-blur border-b border-gray-200 dark:border-gray-800">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-green-700 dark:text-green-500 truncate">Anwarul Quran</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {session ? `Welcome, ${session.name}` : "Public View"}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* On a computer, the side menu has this switch */}
          <div className={session ? "lg:hidden" : ""}>
            <ThemeToggle />
          </div>
          {!session && (
            <Button onClick={() => handleBack("/login")} className="w-auto min-h-11 px-4 rounded-xl">
              Login
            </Button>
          )}
        </div>
      </header>

      <PageBody className="space-y-8">
        {status?.maintenance && isSuperAdmin && (
          <Notice tone="warning" icon={Wrench} title="Maintenance mode is on">
            Only super admins can use the app. Switch it off in the app settings.
          </Notice>
        )}
        {status?.announcement && (
          <Notice tone="info" icon={Megaphone} title="Announcement">
            <p className="text-base whitespace-pre-line">{status.announcement}</p>
          </Notice>
        )}
        <section className="grid lg:grid-cols-[1fr_1.4fr] gap-3">
          <div className="p-5 lg:p-6 rounded-2xl bg-green-900 text-white flex items-end justify-between gap-4 star-pattern">
            <div>
              <p className="text-base text-green-100">Total Families</p>
              <p className="mt-1 text-5xl font-bold leading-none tabular-nums">{stats.total}</p>
            </div>
            <p className="px-3 py-1 rounded-full bg-white/15 text-sm font-medium">+{stats.newToday} New Today</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Given today" value={stats.distributedToday} />
            <Stat label="Kits all time" value={stats.totalKitsAllTime} />
            <Stat label="Rejected" value={stats.blacklisted} />
          </div>
        </section>

        <Section title="Daily work">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <MenuCard layout="tile" icon={ShieldCheck} tone="orange" title="Check-In" description="Station 1: Verification" onClick={() => handleBack("/distribution/check-in")} />
            <MenuCard layout="tile" icon={ListOrdered} tone="teal" title="Ration Queue" description="Station 2: Distribution" onClick={() => handleBack("/distribution/live-queue")} />
            <MenuCard layout="tile" icon={UserPlus} tone="green" title="Register" description="Add a new family" onClick={() => handleBack("/register")} />
            <MenuCard layout="tile" icon={Users} tone="purple" title="Families" description="Full list and edits" onClick={() => handleBack("/beneficiaries")} />
          </div>
        </Section>

        <Section title="3-Year Cycle">
          <div className="p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl">
            <div className="h-3 flex rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
              {cycleParts.map((part) => (
                <div key={part.label} className={part.color} style={{ width: `${getWidth(part.value)}%` }} />
              ))}
            </div>
            <ul className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-10 gap-y-2">
              {cycleParts.map((part) => (
                <li key={part.label} className="flex items-center gap-2 text-base text-gray-600 dark:text-gray-300">
                  <span className={`w-2.5 h-2.5 rounded-full ${part.color}`} />
                  {part.label}
                  <strong className="ml-auto text-gray-900 dark:text-white tabular-nums">{part.value}</strong>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {moreGroups.map((group) => (
          <Section key={group.title} title={group.title}>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {group.items.map((item) => (
                <MenuCard
                  key={item.href}
                  icon={item.icon}
                  tone="gray"
                  title={item.label}
                  badge={item.href === "/admin/users" && pendingUserCount > 0 ? (pendingUserCount > 99 ? "99+" : String(pendingUserCount)) : undefined}
                  onClick={() => handleBack(item.href)}
                />
              ))}
            </div>
          </Section>
        ))}
      </PageBody>
    </div>
  );
}
