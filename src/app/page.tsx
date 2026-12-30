"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle, CheckCircle2, ChevronRight, ListOrdered, LogIn, Megaphone, Package, Receipt, RefreshCw, Search, ShieldCheck, UserCheck,
  UserPlus, Users, Wrench, type LucideIcon,
} from "lucide-react";
import { getSession } from "@/app/actions/authActions";
import { getHomeData } from "@/app/actions/getHomeData";
import { getAppStatus } from "@/app/actions/settingsActions";
import CycleChart from "@/components/home/CycleChart";
import YearChart from "@/components/home/YearChart";
import Logo from "@/components/layout/Logo";
import { openQuickSearch } from "@/components/layout/QuickSearch";
import { ThemeToggle } from "@/components/ThemeToggle";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import IconButton from "@/components/ui/IconButton";
import MenuCard from "@/components/ui/MenuCard";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageBody from "@/components/ui/PageBody";
import Stat from "@/components/ui/Stat";
import { LOW_STOCK } from "@/constants/stock";
import { useBackNavigation } from "@/hooks/useBackNavigation";

type HomeData = NonNullable<Awaited<ReturnType<typeof getHomeData>>>;
type Task = { title: string; text: string; icon: LucideIcon; count: number; onOpen: () => void };

function TodayPanel({ data, onOpen }: { data: HomeData; onOpen: (route: string) => void }) {
  const tokens = data.givenToday + data.waiting;
  return (
    <section aria-label="Today" className="hero h-full p-5 sm:p-7 flex flex-col rounded-3xl">
      <p className="text-base text-green-100">
        {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
      </p>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <p>
          <span className="block text-6xl sm:text-7xl font-semibold leading-none tracking-tight">{data.givenToday}</span>
          <span className="block mt-2 text-lg text-green-100">{data.givenToday === 1 ? "ration" : "rations"} given today</span>
        </p>
        <dl className="flex gap-8">
          {[["Waiting", data.waiting], ["Kits left", data.stock]].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-base text-green-100">{label}</dt>
              <dd className="text-3xl font-semibold leading-tight">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-6">
        <div
          role="meter"
          aria-label="Tokens served today"
          aria-valuemin={0}
          aria-valuemax={tokens}
          aria-valuenow={data.givenToday}
          className="h-2.5 rounded-full overflow-hidden bg-white/15"
        >
          <div className="h-full rounded-full bg-gold transition-[width] duration-700" style={{ width: `${tokens > 0 ? (data.givenToday / tokens) * 100 : 0}%` }} />
        </div>
        <p className="mt-2 text-sm text-green-100">{tokens > 0 ? `${data.givenToday} of ${tokens} tokens served` : "No tokens given yet today"}</p>
      </div>

      <div className="mt-auto pt-6 grid grid-cols-2 sm:flex gap-3">
        <button
          type="button"
          onClick={() => onOpen("/distribution/check-in")}
          className="min-h-13 px-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-green-900 text-base font-semibold hover:bg-green-50 active:scale-[0.98] transition"
        >
          <ShieldCheck className="w-5 h-5" /> Check-in
        </button>
        <button
          type="button"
          onClick={() => onOpen("/distribution/live-queue")}
          className="min-h-13 px-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-white/12 text-white text-base font-semibold hover:bg-white/20 active:scale-[0.98] transition"
        >
          <ListOrdered className="w-5 h-5" /> Queue
        </button>
      </div>
    </section>
  );
}

function TaskList({ tasks }: { tasks: Task[] }) {
  return (
    <Card title="Needs attention" className="h-full">
      {tasks.length === 0 ? (
        <p className="py-4 flex items-center gap-3 text-base text-gray-600 dark:text-gray-300">
          <CheckCircle2 className="w-6 h-6 shrink-0 text-green-600 dark:text-green-400" /> Nothing is waiting for you.
        </p>
      ) : (
        <ul className="-mx-2">
          {tasks.map((task) => (
            <li key={task.title}>
              <button
                type="button"
                onClick={task.onOpen}
                className="w-full min-h-16 px-2 py-2 flex items-center gap-3 text-left rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <span className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                  <task.icon className="w-5 h-5" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-base font-medium text-gray-900 dark:text-white">{task.title}</span>
                  <span className="block text-sm text-gray-500 dark:text-gray-400">{task.text}</span>
                </span>
                <span className="text-xl font-semibold text-gray-900 dark:text-white">{task.count}</span>
                <ChevronRight className="w-5 h-5 shrink-0 text-gray-400" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function HomePage() {
  const { isNavigating, handleBack } = useBackNavigation();
  const [page, setPage] = useState<{
    data: HomeData | null;
    session: Awaited<ReturnType<typeof getSession>>;
    status: Awaited<ReturnType<typeof getAppStatus>>;
  } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stillWanted = true;
    Promise.all([getHomeData(), getSession(), getAppStatus()]).then(
      ([data, session, status]) => stillWanted && setPage({ data, session, status }),
      () => stillWanted && setFailed(true)
    );
    return () => {
      stillWanted = false;
    };
  }, []);

  if (isNavigating) return <NavigationLoader message="Opening..." />;
  if (failed) {
    return (
      <PageBody width="narrow">
        <EmptyState icon={AlertTriangle} title="The page could not be loaded">
          <Button className="mt-5" icon={RefreshCw} onClick={() => window.location.reload()}>Try again</Button>
        </EmptyState>
      </PageBody>
    );
  }
  if (!page) return <NavigationLoader message="Loading..." />;

  const { data, session, status } = page;

  if (!data || !session) {
    return (
      <main className="hero relative min-h-dvh p-6 flex flex-col items-center justify-center text-center">
        <ThemeToggle className="absolute right-5 top-5 bg-white/10 dark:bg-white/10 border-transparent dark:border-transparent text-white dark:text-white" />
        <Logo className="w-20 h-20" />
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">Anwarul Quran</h1>
        <p className="mt-2 max-w-sm text-lg text-green-100">Baitulmal: families, ration distribution and collections</p>
        {status.announcement && (
          <p className="mt-6 max-w-md px-5 py-4 flex items-start gap-3 text-left text-base whitespace-pre-line rounded-2xl bg-white/12">
            <Megaphone className="w-5 h-5 mt-0.5 shrink-0" /> <span className="min-w-0 break-words">{status.announcement}</span>
          </p>
        )}
        <button
          type="button"
          onClick={() => handleBack("/login")}
          className="mt-8 min-h-13 px-8 inline-flex items-center gap-2 rounded-2xl bg-white text-green-900 text-base font-semibold active:scale-[0.98] transition"
        >
          <LogIn className="w-5 h-5" /> Login
        </button>
      </main>
    );
  }

  const openDueFamilies = () => {
    sessionStorage.setItem("familyListState", JSON.stringify({ filter: "DUE" })); // Read by the families page
    handleBack("/beneficiaries");
  };

  const tasks: Task[] = [
    { title: "Accounts to approve", text: "New volunteers", icon: UserCheck, count: data.pendingUsers, onOpen: () => handleBack("/admin/users") },
    { title: "Challans to approve", text: "Collections", icon: Receipt, count: data.pendingChallans, onOpen: () => handleBack("/admin/collections/approve") },
    { title: "Re-verification due", text: "Before their next ration", icon: RefreshCw, count: data.due, onOpen: openDueFamilies },
  ].filter((task) => task.count > 0);
  if (data.stock < LOW_STOCK) {
    // Volunteers cannot open the stock page, so for them it leads to the queue, which shows the stock
    const route = session.role === "USER" ? "/distribution/live-queue" : "/admin/inventory";
    tasks.unshift({ title: "Low stock", text: "Ration kits left", icon: Package, count: data.stock, onOpen: () => handleBack(route) });
  }

  return (
    <div className="w-full animate-in fade-in">
      <header className="sticky top-0 z-20 flex items-center gap-2 px-5 lg:px-8 py-3 bg-gray-50/85 dark:bg-gray-950/85 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400">Assalamu alaikum</p>
          <h1 className="text-xl lg:text-2xl font-semibold leading-tight tracking-tight text-gray-900 dark:text-white truncate">{session.name}</h1>
        </div>
        {/* On a computer, both are in the side menu */}
        <IconButton icon={Search} label="Quick search" className="lg:hidden" onClick={openQuickSearch} />
        <ThemeToggle className="lg:hidden" />
      </header>

      <PageBody className="space-y-6">
        {status.maintenance && session.role === "SUPER_ADMIN" && (
          <Notice tone="warning" icon={Wrench} title="Maintenance mode is on">
            Only super admins can use the app. Switch it off in the app settings.
          </Notice>
        )}
        {status.announcement && (
          <Notice tone="info" icon={Megaphone} title="Announcement">
            <p className="text-base whitespace-pre-line">{status.announcement}</p>
          </Notice>
        )}

        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
          <TodayPanel data={data} onOpen={handleBack} />
          <TaskList tasks={tasks} />
        </div>

        <section aria-label="Families" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat label="Families" value={data.total} />
          <Stat label="New today" value={data.newToday} />
          <Stat label="Rations given, all years" value={data.rationsAllTime.toLocaleString("en-IN")} />
          <Stat label="Blocked" value={data.blocked} />
        </section>

        <div className="grid lg:grid-cols-2 gap-4">
          <Card title="Rations given per year">
            <YearChart data={data.rationsByYear} />
          </Card>
          <Card title="Active families in their 3-year cycle">
            <CycleChart counts={data.familiesByRations} />
          </Card>
        </div>

        <section aria-label="Families work" className="grid sm:grid-cols-2 gap-4">
          <MenuCard icon={UserPlus} tone="green" title="Register a family" description="Add a new family" onClick={() => handleBack("/register")} />
          <MenuCard icon={Users} tone="green" title="All families" description="Search, open and edit" onClick={() => handleBack("/beneficiaries")} />
        </section>
      </PageBody>
    </div>
  );
}
