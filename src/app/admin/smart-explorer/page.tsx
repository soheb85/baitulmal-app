"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, ChevronRight, Filter, Pencil, Search, ShieldCheck, UserRound, Users, X } from "lucide-react";
import { fetchFilteredBeneficiaries, getFilterMetadata, type ExplorerFilters } from "@/app/actions/admin/advancedFilterActions";
import FamilyList from "@/components/beneficiary/FamilyList";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import { SelectField, type Option } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Modal from "@/components/ui/Modal";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import TextField from "@/components/ui/TextField";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { useDebounce } from "@/hooks/useDebounce";
import { useSavedState } from "@/hooks/useSavedState";
import type { FamilyRow, FamilySort } from "@/lib/familyList";
import { toOptions } from "@/lib/format";

type Results = Extract<Awaited<ReturnType<typeof fetchFilteredBeneficiaries>>, { success: true }>;
type FilterKey = keyof ExplorerFilters;

const NO_FILTERS: ExplorerFilters = {
  pincode: "", area: "", referencedBy: "", yearCount: "", gender: "", husbandStatus: "", isEarning: "",
  housingType: "", status: "", isException: "", hasProblems: "", todayStatus: "", cycle: "",
};

const yesNo = (yes: string, no: string): Option[] => [{ value: "true", label: yes }, { value: "false", label: no }];

// Pincodes, areas and references come from the database
const FILTER_GROUPS: { title: string; filters: { key: FilterKey; label: string; options?: Option[] }[] }[] = [
  {
    title: "Place",
    filters: [{ key: "area", label: "Area" }, { key: "pincode", label: "Pincode" }],
  },
  {
    title: "Ration and verification",
    filters: [
      {
        key: "yearCount",
        label: "Rations in this cycle",
        options: [
          { value: "0", label: "None yet" },
          { value: "1", label: "1 ration" },
          { value: "2", label: "2 rations" },
          { value: "3", label: "3 or more rations" },
        ],
      },
      { key: "cycle", label: "Verification", options: [{ value: "VALID", label: "Verification valid" }, { value: "DUE", label: "Re-verification due" }] },
      { key: "todayStatus", label: "Queue today", options: [{ value: "CHECKED_IN", label: "In queue now" }, { value: "COLLECTED", label: "Collected today" }] },
      { key: "status", label: "Account", options: toOptions(["ACTIVE", "BLACKLISTED", "ON_HOLD"]) },
    ],
  },
  {
    title: "Family",
    filters: [
      { key: "gender", label: "Gender", options: toOptions(["FEMALE", "MALE"]) },
      {
        key: "husbandStatus",
        label: "Husband status",
        options: toOptions(["ALIVE", "WIDOW", "ABANDONED", "DIVORCED", "DISABLED", "NOT_MARRIED", "OTHERS"]),
      },
      { key: "isEarning", label: "Applicant's income", options: yesNo("Applicant earns", "Applicant has no income") },
      { key: "housingType", label: "House", options: [{ value: "OWN", label: "Own house" }, { value: "RENT", label: "Rented house" }] },
      { key: "hasProblems", label: "Problems", options: yesNo("Has reported problems", "No problems") },
      { key: "isException", label: "Exception", options: yesNo("Exception case", "Standard case") },
      { key: "referencedBy", label: "Referenced by" },
    ],
  },
];

const SORTS = [
  { value: "NAME", label: "Name, A to Z" },
  { value: "NEWEST", label: "Newest first" },
  { value: "OLDEST", label: "Oldest first" },
];

export default function SmartExplorerPage() {
  const router = useRouter();
  const { isNavigating, handleBack } = useBackNavigation("/");
  const { state, update, ready } = useSavedState("smartExplorer", {
    ...NO_FILTERS,
    search: "",
    sort: "NAME" as FamilySort,
    page: 1,
    pageSize: 25,
  });
  const [lists, setLists] = useState<Partial<Record<FilterKey, string[]>>>({});
  const [draft, setDraft] = useState<ExplorerFilters | null>(null); // Filters being chosen in the panel
  const [selected, setSelected] = useState<FamilyRow | null>(null);
  const [data, setData] = useState<Results | null>(null);
  const [loading, setLoading] = useState(true);

  const { search: typed, sort, page, pageSize, ...filters } = state;
  const search = useDebounce(typed);
  const filterKey = JSON.stringify(filters); // The object is new on every render; its text is not

  useEffect(() => {
    if (!ready) return;
    let outdated = false; // A slow answer must not replace a newer one
    const load = async () => {
      setLoading(true);
      const result = await fetchFilteredBeneficiaries(JSON.parse(filterKey), search, { page, pageSize, sort });
      if (outdated) return;
      if (result.success) setData(result);
      else showMessage(result.message);
      setLoading(false);
    };
    load();
    return () => {
      outdated = true;
    };
  }, [ready, filterKey, search, page, pageSize, sort]);

  useEffect(() => {
    getFilterMetadata().then((result) => {
      if (result.success && result.data) {
        setLists({ pincode: result.data.pincodes, area: result.data.areas, referencedBy: result.data.references });
      }
    });
  }, []);

  if (isNavigating) return <NavigationLoader message="Just a moment..." />;

  const getOptions = (key: FilterKey, options?: Option[]) =>
    options ?? (lists[key] || []).map((value) => ({ value, label: value }));

  const active = FILTER_GROUPS.flatMap((group) => group.filters)
    .filter(({ key }) => filters[key])
    .map(({ key, label, options }) => ({
      key,
      text: options?.find((option) => option.value === filters[key])?.label ?? `${label}: ${filters[key]}`,
    }));

  const here = "returnTo=/admin/smart-explorer";
  const actions = selected && [
    { icon: UserRound, label: "View profile", text: "The full record", url: `/beneficiaries/${selected._id}?${here}` },
    { icon: Pencil, label: "Edit details", text: "Change the family's data", url: `/beneficiaries/${selected._id}?edit=true&${here}` },
    { icon: BadgeCheck, label: "Verify", text: "Approve or block", url: `/verify?search=${selected.aadharNumber}&${here}` },
    { icon: ShieldCheck, label: "Send to check-in", text: "Station 1", url: `/distribution/check-in?search=${selected.aadharNumber}` },
  ];

  return (
    <div className="w-full">
      <PageHeader title="Smart Explorer" subtitle="Filter families by any detail" onBack={() => handleBack()}>
        <Button variant="secondary" icon={Filter} className="w-auto min-h-11 px-4 rounded-xl" onClick={() => setDraft(filters)}>
          Filters{active.length > 0 && ` (${active.length})`}
        </Button>
      </PageHeader>

      <PageBody>
        <div className="grid sm:grid-cols-[1fr_14rem] gap-3">
          <TextField
            label="Search"
            icon={Search}
            placeholder="Name, Aadhaar or mobile"
            enterKeyHint="search"
            value={typed}
            onChange={(e) => update({ search: e.target.value, page: 1 })}
          />
          <SelectField label="Order" options={SORTS} value={sort} onChange={(value) => update({ sort: value as FamilySort, page: 1 })} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <p role="status" className="mr-2 text-base text-gray-600 dark:text-gray-400">
            {data ? `${data.total} ${data.total === 1 ? "family" : "families"}` : "Loading..."}
          </p>
          {active.map(({ key, text }) => (
            <button
              key={key}
              type="button"
              aria-label={`Remove filter: ${text}`}
              onClick={() => update({ [key]: "", page: 1 })}
              className="max-w-full min-h-11 pl-4 pr-3 inline-flex items-center gap-2 rounded-full bg-green-100 dark:bg-green-900/50 text-base text-green-900 dark:text-green-200"
            >
              <span className="truncate">{text}</span>
              <X className="w-4 h-4 shrink-0" />
            </button>
          ))}
          {(active.length > 0 || typed) && (
            <button
              type="button"
              onClick={() => update({ ...NO_FILTERS, search: "", page: 1 })}
              className="min-h-11 px-3 text-base font-medium text-red-700 dark:text-red-400"
            >
              Clear all
            </button>
          )}
        </div>

        {!data && loading && <ListSkeleton />}
        {data && data.total === 0 && !loading && (
          <EmptyState icon={Users} title="No families match">
            Remove a filter to see more.
          </EmptyState>
        )}
        {data && data.total > 0 && (
          <>
            <FamilyList families={data.rows} busy={loading} showIncome onOpen={setSelected} />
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

      <Modal open={draft !== null} onClose={() => setDraft(null)} label="Filters" layout="panel">
        {draft && (
          <>
            <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-bold">Filters</h2>
              <IconButton icon={X} label="Close filters" onClick={() => setDraft(null)} />
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-7">
              {FILTER_GROUPS.map((group) => (
                <section key={group.title}>
                  <h3 className="mb-3 text-base font-semibold">{group.title}</h3>
                  <div className="space-y-3">
                    {group.filters.map(({ key, label, options }) => (
                      <SelectField
                        key={key}
                        label={label}
                        value={draft[key]}
                        onChange={(value) => setDraft({ ...draft, [key]: value })}
                        options={[{ value: "", label: "Any" }, ...getOptions(key, options)]}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 p-5 border-t border-gray-200 dark:border-gray-800">
              <Button variant="secondary" onClick={() => setDraft(NO_FILTERS)}>Reset</Button>
              <Button
                onClick={() => {
                  update({ ...draft, page: 1 });
                  setDraft(null);
                }}
              >
                Show families
              </Button>
            </div>
          </>
        )}
      </Modal>

      <Modal open={selected !== null} onClose={() => setSelected(null)} label="Choose an action">
        {selected && (
          <>
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold leading-snug break-words">{selected.fullName}</h2>
                <p className="text-base text-gray-500 dark:text-gray-400">{selected.mobileNumber}</p>
              </div>
              <IconButton icon={X} label="Close" onClick={() => setSelected(null)} />
            </div>
            <ul className="mt-4 -mx-2">
              {actions?.map((action) => (
                <li key={action.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(null);
                      router.push(action.url);
                    }}
                    className="w-full min-h-16 px-2 flex items-center gap-4 text-left rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <action.icon className="w-6 h-6 shrink-0 text-green-700 dark:text-green-400" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-base font-semibold">{action.label}</span>
                      <span className="block text-sm text-gray-500 dark:text-gray-400">{action.text}</span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>
    </div>
  );
}
