/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { CheckSquare, ChevronRight, Lock, PlusCircle, Receipt, X } from "lucide-react";
import { getChallans, getCollectionDashboardData, type DateFilter } from "@/app/actions/admin/collectionActions";
import { getSession } from "@/app/actions/authActions";
import ChallanDetails, { ChallanStatus } from "@/components/collections/ChallanDetails";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import { SelectField } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Modal from "@/components/ui/Modal";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Segmented from "@/components/ui/Segmented";
import { FUNDS } from "@/constants/funds";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { formatDate, formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

type Stats = NonNullable<Awaited<ReturnType<typeof getCollectionDashboardData>>["stats"]>;
type Collector = { name: string; total: number; challanCount: number };

const PAGE_SIZE = 10;
const FUND_COLORS = { green: "bg-green-600", blue: "bg-blue-500", purple: "bg-purple-500" };

const PERIODS: { value: DateFilter; label: string }[] = [
  { value: "TODAY", label: "Today" },
  { value: "WEEK", label: "Week" },
  { value: "MONTH", label: "Month" },
  { value: "ALL", label: "All" },
];

const STATUSES = [
  { value: "", label: "All challans" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

export default function CollectionsPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const [session, setSession] = useState<Awaited<ReturnType<typeof getSession>> | undefined>(undefined);
  const [period, setPeriod] = useState<DateFilter>("TODAY");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [summary, setSummary] = useState<{ stats: Stats; collectors: Collector[] } | null>(null);
  const [list, setList] = useState<{ rows: any[]; total: number; page: number } | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  const allowed = Boolean(session?.hasCollectionAccess);

  useEffect(() => {
    getSession().then(setSession);
  }, []);

  useEffect(() => {
    if (!allowed) return;
    let outdated = false; // A slow answer must not replace a newer one
    getCollectionDashboardData(period).then((result) => {
      if (outdated) return;
      if (result.success && result.stats) setSummary({ stats: result.stats, collectors: result.userWise as Collector[] });
      else showMessage(result.message || "Could not load the totals.");
    });
    return () => {
      outdated = true;
    };
  }, [allowed, period]);

  useEffect(() => {
    if (!allowed) return;
    let outdated = false;
    const load = async () => {
      setLoadingList(true);
      const result = await getChallans({ period, status, page, pageSize: PAGE_SIZE });
      if (outdated) return;
      if (result.success) setList(result);
      else showMessage(result.message);
      setLoadingList(false);
    };
    load();
    return () => {
      outdated = true;
    };
  }, [allowed, period, status, page]);

  if (isNavigating || session === undefined) return <NavigationLoader message="Loading collections..." />;

  if (!allowed) {
    return (
      <PageBody width="narrow">
        <EmptyState icon={Lock} title="Access denied">
          <p>You do not have permission to view the collections.</p>
          <Button className="mt-5" onClick={() => handleBack()}>Go back</Button>
        </EmptyState>
      </PageBody>
    );
  }

  const stats = summary?.stats;

  return (
    <div className="w-full">
      <PageHeader title="Collections" subtitle="Donations, receipts and approvals" onBack={() => handleBack()} />

      <PageBody>
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <Segmented
            label="Period"
            className="lg:w-96"
            options={PERIODS}
            value={period}
            onChange={(value) => {
              setPeriod(value);
              setPage(1);
            }}
          />
          <div className="flex gap-3 lg:ml-auto">
            {session?.canSubmitCollection && (
              <Button variant="secondary" icon={PlusCircle} className="px-4 lg:w-auto" onClick={() => handleBack("/admin/collections/submit")}>
                New challan
              </Button>
            )}
            {session?.canApproveCollection && (
              <Button icon={CheckSquare} className="px-4 lg:w-auto" onClick={() => handleBack("/admin/collections/approve")}>
                Approve{stats && stats.pendingApprovals > 0 && ` (${stats.pendingApprovals})`}
              </Button>
            )}
          </div>
        </div>

        {!stats ? (
          <ListSkeleton rows={2} />
        ) : (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-green-900 text-white star-pattern">
              <p className="text-base text-green-100">Approved collection</p>
              <p className="mt-1 text-4xl font-bold tabular-nums break-words">{formatRupees(stats.grandTotal)}</p>
              <dl className="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm text-green-100">Cash</dt>
                  <dd className="text-xl font-semibold tabular-nums break-words">{formatRupees(stats.totalCash)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-green-100">Online</dt>
                  <dd className="text-xl font-semibold tabular-nums break-words">{formatRupees(stats.totalOnline)}</dd>
                </div>
              </dl>
            </div>

            <Card title="By fund">
              <ul className="space-y-4">
                {FUNDS.map((fund) => {
                  const amounts = stats.funds[fund.key];
                  const share = stats.grandTotal > 0 ? (amounts.total / stats.grandTotal) * 100 : 0;
                  return (
                    <li key={fund.key}>
                      <div className="flex justify-between gap-3 text-base">
                        <span className="font-medium text-gray-900 dark:text-white">{fund.label}</span>
                        <span className="font-semibold tabular-nums text-gray-900 dark:text-white">{formatRupees(amounts.total)}</span>
                      </div>
                      <div className="my-1.5 h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                        <div className={cn("h-full rounded-full", FUND_COLORS[fund.tone])} style={{ width: `${share}%` }} />
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatRupees(amounts.cash)} cash, {formatRupees(amounts.online)} online
                      </p>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_20rem] items-start gap-5">
          <section className="min-w-0 space-y-3">
            <div className="flex items-end justify-between gap-3">
              <h2 className="pb-3 text-lg font-semibold text-gray-900 dark:text-white">Challans</h2>
              <div className="w-44">
                <SelectField
                  label="Status"
                  options={STATUSES}
                  value={status}
                  onChange={(value) => {
                    setStatus(value);
                    setPage(1);
                  }}
                />
              </div>
            </div>
            {!list && <ListSkeleton rows={3} />}
            {list && list.total === 0 && !loadingList && (
              <EmptyState icon={Receipt} title="No challans">Nothing was submitted in this period.</EmptyState>
            )}
            {list && list.total > 0 && (
              <>
                <ul className={cn("space-y-3 transition-opacity", loadingList && "opacity-50")}>
                  {list.rows.map((challan) => (
                    <li key={challan._id}>
                      <button
                        type="button"
                        onClick={() => setSelected(challan)}
                        className="w-full p-4 flex items-center gap-3 text-left rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-green-600"
                      >
                        <span className="flex-1 min-w-0">
                          <span className="block text-base font-semibold text-gray-900 dark:text-white truncate">{challan.submittedByName}</span>
                          <span className="block text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(challan.collectionDate)}, {challan.challanNumber}
                          </span>
                        </span>
                        <span className="shrink-0 flex flex-col items-end gap-1">
                          <span className="text-base font-semibold tabular-nums text-gray-900 dark:text-white">{formatRupees(challan.grandTotal)}</span>
                          <ChallanStatus status={challan.status} />
                        </span>
                        <ChevronRight className="w-5 h-5 shrink-0 text-gray-400" />
                      </button>
                    </li>
                  ))}
                </ul>
                <Pagination page={list.page} pageSize={PAGE_SIZE} total={list.total} onPageChange={setPage} />
              </>
            )}
          </section>

          {summary && summary.collectors.length > 0 && (
            <Card title="Top collectors">
              <ol className="divide-y divide-gray-100 dark:divide-gray-800">
                {summary.collectors.map((collector, index) => (
                  <li key={index} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span className="w-6 text-base text-gray-400 tabular-nums">{index + 1}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-base font-medium text-gray-900 dark:text-white truncate">{collector.name}</span>
                      <span className="block text-sm text-gray-500 dark:text-gray-400">{collector.challanCount} approved</span>
                    </span>
                    <span className="text-base font-semibold tabular-nums text-gray-900 dark:text-white">{formatRupees(collector.total)}</span>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>
      </PageBody>

      <Modal open={selected !== null} onClose={() => setSelected(null)} label="Challan" layout="panel">
        {selected && (
          <>
            <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-200 dark:border-gray-800">
              <h2 className="flex-1 min-w-0 text-lg font-bold break-words">{selected.challanNumber}</h2>
              <ChallanStatus status={selected.status} />
              <IconButton icon={X} label="Close" onClick={() => setSelected(null)} />
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <ChallanDetails challan={selected} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
