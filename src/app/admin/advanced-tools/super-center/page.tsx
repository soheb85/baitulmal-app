/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { executeSuperOperation, fetchSuperData } from "@/app/actions/admin/superActions";
import RuleEditor, { type Rule } from "@/components/admin/RuleEditor";
import SelectList from "@/components/admin/SelectList";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { SelectField } from "@/components/ui/Field";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import Segmented from "@/components/ui/Segmented";
import TextField from "@/components/ui/TextField";
import { DATABASE_COLLECTIONS, getFlatPathsForCollection } from "@/constants/databaseSchema";

type Operation = "OVERRIDE" | "PULL_ARRAY" | "DELETE_DOCS";

const MAX_RESULTS = 1000; // The limit in fetchSuperData
const PREVIEW_ROWS = 10;
const NEW_RULE: Rule = { field: "", operator: "equals", value: "" };
const NO_ACTION = { field: "", value: "", matchKey: "" };

const OPERATORS = [
  { value: "equals", label: "Equal to" },
  { value: "not_equals", label: "Not equal to" },
  { value: "like", label: "Contains" },
  { value: "not_like", label: "Does not contain" },
  { value: "greater_than", label: "More than" },
  { value: "greater_than_equal", label: "At least" },
  { value: "less_than", label: "Less than" },
  { value: "less_than_equal", label: "At most" },
  { value: "in", label: "One of (A, B, C)" },
  { value: "between", label: "Between (min, max)" },
];
const OPERATIONS: { value: Operation; label: string }[] = [
  { value: "OVERRIDE", label: "Set a field" },
  { value: "PULL_ARRAY", label: "Remove from list" },
  { value: "DELETE_DOCS", label: "Delete" },
];

const toChoices = (paths: string[], emptyLabel: string) => [{ value: "", label: emptyLabel }, ...paths.map((path) => ({ value: path, label: path }))];
const getTitle = (record: any) => record.fullName || record.name || record.challanNumber || record.action || record.type || record._id;

function getText(record: any, path: string) {
  const value = path.split(".").reduce((current, part) => current?.[part], record);
  if (value === null || value === undefined || value === "") return "Empty";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

export default function SuperCenterPage() {
  const [collection, setCollection] = useState<string>("beneficiaries");
  const [rules, setRules] = useState<Rule[]>([NEW_RULE]);
  const [records, setRecords] = useState<any[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [operation, setOperation] = useState<Operation>("OVERRIDE");
  const [action, setAction] = useState(NO_ACTION);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState("");

  const paths = useMemo(() => getFlatPathsForCollection(collection as any) || [], [collection]);

  const search = async () => {
    setLoading(true);
    const found = await fetchSuperData(collection, rules);
    setLoading(false);
    setSelected([]);
    if (!found.success) return showMessage(found.message);
    setRecords(found.data);
  };

  const handleCollection = (value: string) => {
    setCollection(value);
    setRules([NEW_RULE]);
    setRecords(null);
    setSelected([]);
    setAction(NO_ACTION);
    setResult("");
  };

  const canRun = operation === "DELETE_DOCS" || (action.field !== "" && (operation === "OVERRIDE" || action.value.trim() !== ""));

  const handleRun = async () => {
    const what = {
      OVERRIDE: `Set "${action.field}" to "${action.value || "empty"}"`,
      PULL_ARRAY: `Remove "${action.value}" from "${action.field}"`,
      DELETE_DOCS: "Delete for good",
    }[operation];
    if (!(await askConfirm(`${what}: ${selected.length} records in ${collection}.\n\nThis cannot be undone.`, { confirmLabel: operation === "DELETE_DOCS" ? "Yes, delete" : "Yes, change", danger: true }))) return;

    const payload = operation === "PULL_ARRAY"
      ? { arrayField: action.field, matchKey: action.matchKey.trim(), matchValue: action.value }
      : { field: action.field, value: action.value };
    setSaving(true);
    const done = await executeSuperOperation(collection, operation, selected, payload);
    setSaving(false);
    if (!done.success) return showMessage(done.message);
    setAction(NO_ACTION);
    setResult(done.message || "Done.");
    window.scrollTo({ top: 0 });
    await search();
  };

  return (
    <ToolPage
      title="Super operations"
      subtitle="Change or delete by conditions"
      width="wide"
      warning="Works directly on the database, without the normal checks or an entry in the audit log. Make a full backup first."
      result={result}
    >
      <div className="grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] gap-5 items-start">
        <Card title="Find records" className="space-y-4">
          <SelectField label="Collection" value={collection} onChange={handleCollection} options={DATABASE_COLLECTIONS.map((name) => ({ value: name, label: name }))} />
          <RuleEditor rules={rules} onChange={setRules} newRule={NEW_RULE} fields={toChoices(paths, "Choose a field...")} operators={OPERATORS} />
          <Button icon={Search} loading={loading} onClick={() => { setResult(""); search(); }}>Find records</Button>
        </Card>

        <div className="space-y-5 min-w-0">
          {!records && <EmptyState icon={Search} title="No search yet">Set at least one condition to see the records.</EmptyState>}
          {records?.length === 0 && <EmptyState icon={SearchX} title="Nothing matches">Statuses are stored in capitals, for example ACTIVE.</EmptyState>}
          {records && records.length > 0 && (
            <>
              {selected.length > 0 && (
                <Card title="Choose what to do" className="space-y-4">
                  <Segmented label="Operation" value={operation} options={OPERATIONS} onChange={(value) => { setOperation(value); setAction(NO_ACTION); }} />
                  {operation !== "DELETE_DOCS" && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      <SelectField
                        label={operation === "OVERRIDE" ? "Field" : "List"}
                        value={action.field}
                        onChange={(field) => setAction({ ...action, field })}
                        options={toChoices(operation === "OVERRIDE" ? paths : paths.filter((path) => !path.includes(".")), "Choose...")}
                      />
                      {operation === "PULL_ARRAY" && (
                        <TextField label="Compare by (empty for plain lists)" placeholder="year" value={action.matchKey} onChange={(e) => setAction({ ...action, matchKey: e.target.value })} />
                      )}
                      <TextField
                        label={operation === "OVERRIDE" ? "New value" : "Remove entries with"}
                        placeholder={operation === "OVERRIDE" ? "Dates as DD/MM/YYYY" : "2025"}
                        value={action.value}
                        onChange={(e) => setAction({ ...action, value: e.target.value })}
                      />
                    </div>
                  )}
                  {operation === "OVERRIDE" && action.field && (
                    <ul className="divide-y divide-gray-200 dark:divide-gray-800 text-base">
                      {records.filter((record) => selected.includes(record._id)).slice(0, PREVIEW_ROWS).map((record) => (
                        <li key={record._id} className="py-2">
                          <span className="block text-sm text-gray-500 dark:text-gray-400 break-words">{getTitle(record)}</span>
                          <span className="block text-gray-900 dark:text-white break-words">
                            {getText(record, action.field)} → <strong>{action.value || "Empty"}</strong>
                          </span>
                        </li>
                      ))}
                      {selected.length > PREVIEW_ROWS && <li className="py-2 text-gray-500">and {selected.length - PREVIEW_ROWS} more</li>}
                    </ul>
                  )}
                  <Button variant="danger" loading={saving} disabled={!canRun} onClick={handleRun}>
                    {operation === "DELETE_DOCS" ? "Delete" : "Change"} {selected.length} records
                  </Button>
                </Card>
              )}
              <section>
                <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Choose the records</h2>
                {records.length === MAX_RESULTS && (
                  <p className="mb-3 text-base text-gray-500 dark:text-gray-400">Only the first {MAX_RESULTS} are shown and changed.</p>
                )}
                <SelectList
                  selected={selected}
                  onChange={setSelected}
                  rows={records.map((record) => ({ id: record._id, title: String(getTitle(record)), text: `ID ${record._id}` }))}
                />
              </section>
            </>
          )}
        </div>
      </div>
    </ToolPage>
  );
}
