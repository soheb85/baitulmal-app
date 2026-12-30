"use client";

import { useState } from "react";
import { Download, FileSearch, SearchX, X } from "lucide-react";
import { getReportData } from "@/app/actions/reportActions";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import { SelectField, SwitchField } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Segmented from "@/components/ui/Segmented";
import TextField from "@/components/ui/TextField";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { downloadReportPdf, maskedAadhaar, maskedMobile, type Privacy, type Report, type ReportType } from "@/lib/reportPdf";

const getToday = () => new Date().toISOString().split("T")[0];

export default function ReportsPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const [type, setType] = useState<ReportType>("distribution");
  const [filters, setFilters] = useState(() => ({
    startDate: getToday(),
    endDate: getToday(),
    statusFilter: "ALL",
    genderFilter: "ALL",
    housingFilter: "ALL",
    areaFilter: "",
  }));
  const [privacy, setPrivacy] = useState<Privacy>({ hideName: false, maskMobile: true, maskAadhaar: true });
  const [loading, setLoading] = useState(false);
  // The report keeps its own type, so changing the form does not change a loaded preview
  const [report, setReport] = useState<(Report & { type: ReportType }) | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const setFilter = (change: Partial<typeof filters>) => setFilters((prev) => ({ ...prev, ...change }));

  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (type === "distribution" && filters.startDate > filters.endDate) return showMessage("The start date is after the end date.");
    setLoading(true);
    try {
      const { startDate, endDate, statusFilter, ...shared } = filters;
      const result = await getReportData({ type, ...shared, ...(type === "distribution" ? { startDate, endDate } : { statusFilter }) });
      setReport({ ...result, type });
      setSelected(new Set(result.data.map((row) => row.id))); // Everyone, until the user unticks some
      setPage(1);
    } catch {
      showMessage("Could not load the report. Please try again.");
    }
    setLoading(false);
  };

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  if (isNavigating) return <NavigationLoader message="Returning..." />;

  const allSelected = report !== null && selected.size === report.data.length;
  const cell = "p-3 text-base whitespace-nowrap";

  return (
    <div className="w-full">
      <PageHeader title="Reports" subtitle="Filter, preview and save as PDF" onBack={() => handleBack()} />

      <PageBody className="grid lg:grid-cols-[22rem_1fr] items-start gap-5 space-y-0">
        <form onSubmit={handlePreview} className="min-w-0 space-y-4">
          <Segmented
            label="Report"
            value={type}
            onChange={setType}
            options={[{ value: "distribution", label: "Distribution log" }, { value: "master", label: "Master list" }]}
          />
          <Card title="Filters">
            <div className="space-y-3">
              {type === "distribution" ? (
                <div className="grid grid-cols-2 gap-3">
                  <TextField label="From" type="date" className="px-3" value={filters.startDate} onChange={(e) => setFilter({ startDate: e.target.value })} />
                  <TextField label="To" type="date" className="px-3" value={filters.endDate} onChange={(e) => setFilter({ endDate: e.target.value })} />
                </div>
              ) : (
                <SelectField
                  label="Status"
                  value={filters.statusFilter}
                  onChange={(statusFilter) => setFilter({ statusFilter })}
                  options={[
                    { value: "ALL", label: "All families" },
                    { value: "ACTIVE", label: "Active" },
                    { value: "ON_HOLD", label: "On hold" },
                    { value: "BLACKLISTED", label: "Blocked" },
                  ]}
                />
              )}
              <div className="grid grid-cols-2 gap-3">
                <SelectField
                  label="Gender"
                  value={filters.genderFilter}
                  onChange={(genderFilter) => setFilter({ genderFilter })}
                  options={[{ value: "ALL", label: "Any" }, { value: "FEMALE", label: "Female" }, { value: "MALE", label: "Male" }]}
                />
                <SelectField
                  label="House"
                  value={filters.housingFilter}
                  onChange={(housingFilter) => setFilter({ housingFilter })}
                  options={[{ value: "ALL", label: "Any" }, { value: "OWN", label: "Own" }, { value: "RENT", label: "Rented" }]}
                />
              </div>
              <TextField label="Area" placeholder="For example: Kurla" value={filters.areaFilter} onChange={(e) => setFilter({ areaFilter: e.target.value })} />
            </div>
          </Card>
          <div className="space-y-2">
            <SwitchField label="Hide names" checked={privacy.hideName} onChange={(hideName) => setPrivacy({ ...privacy, hideName })} />
            <SwitchField label="Hide mobile numbers" checked={privacy.maskMobile} onChange={(maskMobile) => setPrivacy({ ...privacy, maskMobile })} />
            <SwitchField label="Hide Aadhaar numbers" checked={privacy.maskAadhaar} onChange={(maskAadhaar) => setPrivacy({ ...privacy, maskAadhaar })} />
          </div>
          <Button type="submit" variant={report ? "secondary" : "primary"} icon={FileSearch} loading={loading}>
            {report ? "Refresh preview" : "Show preview"}
          </Button>
        </form>

        <section aria-label="Preview" className="min-w-0 space-y-4">
          {!report && (
            <EmptyState icon={FileSearch} title="No preview yet">Choose the filters, then show the preview.</EmptyState>
          )}
          {report && report.data.length === 0 && (
            <EmptyState icon={SearchX} title="No records found">Try changing your filters.</EmptyState>
          )}
          {report && report.data.length > 0 && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-48">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{report.title}</h2>
                  <p role="status" className="text-sm text-gray-500 dark:text-gray-400">
                    {selected.size} of {report.data.length} selected
                  </p>
                </div>
                <IconButton icon={X} label="Close preview" onClick={() => setReport(null)} />
                <Button
                  icon={Download}
                  className="sm:w-auto"
                  disabled={selected.size === 0}
                  onClick={() => downloadReportPdf(report, report.data.filter((row) => selected.has(row.id)), report.type, privacy)}
                >
                  Save PDF ({selected.size})
                </Button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                <table className="w-full text-left text-gray-900 dark:text-white tabular-nums">
                  <thead className="text-sm text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                    <tr>
                      <th className="w-12">
                        <label className="w-12 h-12 flex items-center justify-center">
                          <input
                            type="checkbox"
                            aria-label="Select all records, on every page"
                            checked={allSelected}
                            onChange={() => setSelected(new Set(allSelected ? [] : report.data.map((row) => row.id)))}
                            className="w-5 h-5 accent-green-700"
                          />
                        </label>
                      </th>
                      {report.type === "distribution" && <th className="p-3 font-medium">Token</th>}
                      <th className="p-3 font-medium">Name</th>
                      <th className="p-3 font-medium">Mobile</th>
                      <th className="p-3 font-medium">Aadhaar</th>
                      <th className="p-3 font-medium">{report.type === "distribution" ? "Time" : "Rations"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {report.data.slice((page - 1) * pageSize, page * pageSize).map((row) => (
                      <tr key={row.id} onClick={() => toggle(row.id)} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td>
                          <label onClick={(e) => e.stopPropagation()} className="w-12 h-12 flex items-center justify-center">
                            <input
                              type="checkbox"
                              aria-label={`Select ${row.fullName}`}
                              checked={selected.has(row.id)}
                              onChange={() => toggle(row.id)}
                              className="w-5 h-5 accent-green-700"
                            />
                          </label>
                        </td>
                        {report.type === "distribution" && <td className={cell}>{row.token}</td>}
                        <td className="p-3 text-base min-w-40 break-words">{privacy.hideName ? "******" : row.fullName}</td>
                        <td className={cell}>{maskedMobile(row.mobileNumber, privacy.maskMobile)}</td>
                        <td className={cell}>{maskedAadhaar(row.aadharNumber, privacy.maskAadhaar)}</td>
                        <td className={cell}>{row.timeOrHistory}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={page}
                pageSize={pageSize}
                total={report.data.length}
                onPageChange={setPage}
                pageSizes={[25, 50, 100]}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </>
          )}
        </section>
      </PageBody>
    </div>
  );
}
