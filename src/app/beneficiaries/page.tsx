"use client";

import { useEffect, useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import { getBeneficiaries, type FamilyFilter } from "@/app/actions/getBeneficiaries";
import FamilyList from "@/components/beneficiary/FamilyList";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import { SelectField } from "@/components/ui/Field";
import ListSkeleton from "@/components/ui/ListSkeleton";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Stat from "@/components/ui/Stat";
import TextField from "@/components/ui/TextField";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { useDebounce } from "@/hooks/useDebounce";
import { useSavedState } from "@/hooks/useSavedState";
import type { FamilySort } from "@/lib/familyList";

type ListData = Extract<Awaited<ReturnType<typeof getBeneficiaries>>, { success: true }>;

const FILTERS: { value: FamilyFilter; label: string; tone: "gray" | "green" | "purple" | "amber" | "red" }[] = [
  { value: "ALL", label: "All families", tone: "gray" },
  { value: "ACTIVE", label: "Active", tone: "green" },
  { value: "IN_QUEUE", label: "In queue today", tone: "purple" },
  { value: "DUE", label: "Re-verification due", tone: "amber" },
  { value: "BLACKLISTED", label: "Blocked", tone: "red" },
];

const SORTS = [
  { value: "NEWEST", label: "Newest first" },
  { value: "OLDEST", label: "Oldest first" },
  { value: "NAME", label: "Name, A to Z" },
];

export default function BeneficiariesListPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const { state, update, ready } = useSavedState("familyListState", {
    search: "",
    filter: "ALL" as FamilyFilter,
    sort: "NEWEST" as FamilySort,
    page: 1,
    pageSize: 10,
  });
  const [data, setData] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);

  const { filter, sort, page, pageSize } = state;
  const search = useDebounce(state.search);

  useEffect(() => {
    if (!ready) return;
    let outdated = false; // A slow answer must not replace a newer one
    const load = async () => {
      setLoading(true);
      const result = await getBeneficiaries({ page, pageSize, search, filter, sort });
      if (outdated) return;
      if (result.success) setData(result);
      else showMessage(result.message);
      setLoading(false);
    };
    load();
    return () => {
      outdated = true;
    };
  }, [ready, page, pageSize, search, filter, sort]);

  if (isNavigating) return <NavigationLoader message="Opening profile..." />;

  return (
    <div className="w-full">
      <PageHeader title="Families" subtitle="Everyone registered with the Baitulmal" onBack={() => handleBack("/")}>
        <Button icon={UserPlus} className="w-auto min-h-11 px-4 rounded-xl" onClick={() => handleBack("/register")}>
          <span className="max-sm:sr-only">Register family</span>
        </Button>
      </PageHeader>

      <PageBody>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
          {FILTERS.map((item) => (
            <Stat
              key={item.value}
              label={item.label}
              tone={item.tone}
              value={data ? data.counts[item.value] : "..."}
              active={filter === item.value}
              onClick={() => update({ filter: item.value, page: 1 })}
            />
          ))}
        </div>

        <div className="grid sm:grid-cols-[1fr_14rem] gap-3">
          <TextField
            label="Search"
            icon={Search}
            placeholder="Name, mobile or Aadhaar"
            enterKeyHint="search"
            value={state.search}
            onChange={(e) => update({ search: e.target.value, page: 1 })}
          />
          <SelectField label="Order" options={SORTS} value={sort} onChange={(value) => update({ sort: value as FamilySort, page: 1 })} />
        </div>

        {!data && loading && <ListSkeleton />}
        {data && data.total === 0 && !loading && (
          <EmptyState icon={Users} title="No families found">
            Try another name or number, or choose &quot;All families&quot;.
          </EmptyState>
        )}
        {data && data.total > 0 && (
          <>
            <FamilyList families={data.rows} busy={loading} onOpen={(family) => handleBack(`/beneficiaries/${family._id}`)} />
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={(value) => update({ page: value })}
              pageSizes={[10, 25, 50, 100]}
              onPageSizeChange={(value) => update({ pageSize: value, page: 1 })}
            />
          </>
        )}
      </PageBody>
    </div>
  );
}
