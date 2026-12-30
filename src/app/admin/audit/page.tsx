"use client";

import { useEffect, useState } from "react";
import { Activity, Search } from "lucide-react";
import { getAuditLogs } from "@/app/actions/auditActions";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import { SelectField } from "@/components/ui/Field";
import ListSkeleton from "@/components/ui/ListSkeleton";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import TextField from "@/components/ui/TextField";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { useDebounce } from "@/hooks/useDebounce";
import { formatLabel, toOptions } from "@/lib/format";
import { cn } from "@/lib/utils";

type LogPage = Extract<Awaited<ReturnType<typeof getAuditLogs>>, { success: true }>;

// By word, so a new kind of action gets a sensible colour too
function getTone(action: string): BadgeTone {
  if (/DELETE|WIPE|BLACKLIST|REJECT|BLOCK|RESET/.test(action)) return "red";
  if (/APPROVE|VERIF|DISTRIBUT|COLLECT|ACTIVE/.test(action)) return "green";
  if (/UPDATE|OVERRIDE|EDIT|STOCK/.test(action)) return "amber";
  return "blue";
}

const formatTime = (value: string) =>
  new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function AuditPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const [data, setData] = useState<LogPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [typed, setTyped] = useState("");
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const search = useDebounce(typed);

  useEffect(() => {
    let outdated = false; // A slow answer must not replace a newer one
    const load = async () => {
      setLoading(true);
      const result = await getAuditLogs({ page, pageSize, action, search });
      if (outdated) return;
      if (result.success) setData(result);
      else showMessage(result.message);
      setLoading(false);
    };
    load();
    return () => {
      outdated = true;
    };
  }, [page, pageSize, action, search]);

  if (isNavigating) return <NavigationLoader message="Returning to Dashboard..." />;

  return (
    <div className="w-full">
      <PageHeader title="Audit log" subtitle="Who did what. Entries are kept for 10 days." onBack={() => handleBack()} />
      <PageBody className="max-w-5xl">
        <div className="grid sm:grid-cols-[1fr_16rem] gap-3">
          <TextField
            label="Search"
            icon={Search}
            placeholder="Staff, family or details"
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              setPage(1);
            }}
          />
          <SelectField
            label="Action"
            value={action}
            options={[{ value: "", label: "All actions" }, ...toOptions(data?.actions ?? [])]}
            onChange={(value) => {
              setAction(value);
              setPage(1);
            }}
          />
        </div>

        {!data && loading && <ListSkeleton />}
        {data && data.total === 0 && !loading && <EmptyState icon={Activity} title="No entries found" />}
        {data && data.total > 0 && (
          <>
            <ul
              className={cn(
                "px-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800 transition-opacity",
                loading && "opacity-50"
              )}
            >
              {data.rows.map((log) => (
                <li key={log._id} className="py-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Badge tone={getTone(log.action)}>{formatLabel(log.action)}</Badge>
                    <span className="min-w-0 text-base font-medium text-gray-900 dark:text-white break-words">{log.beneficiaryName}</span>
                    <time dateTime={log.timestamp} className="ml-auto text-sm text-gray-500 dark:text-gray-400">{formatTime(log.timestamp)}</time>
                  </div>
                  {log.details && <p className="mt-1.5 text-base text-gray-700 dark:text-gray-300 break-words">{log.details}</p>}
                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">by {log.performedBy}</p>
                </li>
              ))}
            </ul>
            <Pagination
              page={data.page}
              pageSize={pageSize}
              total={data.total}
              onPageChange={setPage}
              pageSizes={[25, 50, 100]}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </>
        )}
      </PageBody>
    </div>
  );
}
