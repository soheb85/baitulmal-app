/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { SearchX, Trash2 } from "lucide-react";
import { executeBulkDelete, executeWipeAll, getTotalBeneficiaryCount, searchForBulkDelete } from "@/app/actions/admin/bulkDeleteActions";
import SearchBox from "@/components/admin/SearchBox";
import SelectList from "@/components/admin/SelectList";
import ToolPage from "@/components/admin/ToolPage";
import { StatusBadge } from "@/components/beneficiary/FamilyDetails";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import Segmented from "@/components/ui/Segmented";
import Stat from "@/components/ui/Stat";
import TextField from "@/components/ui/TextField";

type Mode = "SELECT" | "ALL";

const MAX_RESULTS = 100; // The limit in searchForBulkDelete
const WIPE_TEXT = "DELETE ALL";

export default function BulkDeletePage() {
  const [mode, setMode] = useState<Mode>("SELECT");
  const [query, setQuery] = useState("");
  const [families, setFamilies] = useState<any[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  const handleMode = async (value: Mode) => {
    setMode(value);
    setResult("");
    setTyped("");
    if (value === "SELECT") return;
    const count = await getTotalBeneficiaryCount();
    if (count.success) setTotal(count.count ?? 0);
    else showMessage(count.message);
  };

  const handleSearch = async () => {
    setLoading(true);
    setResult("");
    setSelected([]);
    setFamilies(await searchForBulkDelete(query));
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!(await askConfirm(`Delete ${selected.length} families for good? This cannot be undone.`, { confirmLabel: `Delete ${selected.length}`, danger: true }))) return;
    setLoading(true);
    const deleted = await executeBulkDelete(selected);
    setLoading(false);
    if (!deleted.success) return showMessage(deleted.message);
    setFamilies((old) => (old || []).filter((family) => !selected.includes(family._id)));
    setSelected([]);
    setResult(`${deleted.deletedCount} families deleted.`);
  };

  const handleWipe = async () => {
    if (!(await askConfirm(`Last question: delete ALL ${total} families for good?`, { confirmLabel: "Delete all", danger: true }))) return;
    setLoading(true);
    const deleted = await executeWipeAll();
    setLoading(false);
    if (!deleted.success) return showMessage(deleted.message);
    setTyped("");
    setTotal(0);
    setFamilies(null);
    setSelected([]);
    setResult(`${deleted.deletedCount} families deleted.`);
  };

  return (
    <ToolPage
      title="Delete many records"
      subtitle="Danger zone"
      warning="Deleted families cannot be brought back. Make a full backup first."
      result={result}
      bottomBar={
        mode === "SELECT" && selected.length > 0 && (
          <Button variant="danger" icon={Trash2} loading={loading} onClick={handleDelete}>Delete {selected.length} selected</Button>
        )
      }
    >
      <Segmented
        label="What to delete"
        value={mode}
        onChange={handleMode}
        options={[{ value: "SELECT", label: "Choose families" }, { value: "ALL", label: "Everything" }]}
      />

      {mode === "SELECT" && (
        <>
          <SearchBox label="Name, number, area or status" value={query} onChange={setQuery} onSearch={handleSearch} loading={loading} />
          {families?.length === 0 && <EmptyState icon={SearchX} title="No families to show">Try another search.</EmptyState>}
          {families && families.length > 0 && (
            <>
              {families.length === MAX_RESULTS && (
                <p className="text-base text-gray-500 dark:text-gray-400">Only the first {MAX_RESULTS} are shown.</p>
              )}
              <SelectList
                selected={selected}
                onChange={setSelected}
                rows={families.map((family) => ({
                  id: family._id,
                  title: family.fullName,
                  text: `${family.mobileNumber} · ${family.area || family.currentPincode}`,
                  badge: <StatusBadge status={family.status} />,
                }))}
              />
            </>
          )}
        </>
      )}

      {mode === "ALL" && (
        <Card className="space-y-5 border-red-300 dark:border-red-900">
          <Stat label="Families that would be deleted" value={total ?? "..."} tone="red" />
          <TextField
            label={`Type ${WIPE_TEXT} to continue`}
            autoComplete="off"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          <Button variant="danger" icon={Trash2} loading={loading} disabled={typed !== WIPE_TEXT || !total} onClick={handleWipe}>
            Delete all families
          </Button>
        </Card>
      )}
    </ToolPage>
  );
}
