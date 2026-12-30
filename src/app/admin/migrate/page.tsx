/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, History, RotateCcw, Trash2, XCircle } from "lucide-react";
import { deleteBackup, executeDynamicMigration, getBackups, restoreBackup } from "@/app/actions/migrationActions";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { SelectField, SwitchField } from "@/components/ui/Field";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import IconButton from "@/components/ui/IconButton";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Notice from "@/components/ui/Notice";
import Segmented from "@/components/ui/Segmented";
import TextField from "@/components/ui/TextField";
import { COLLECTION_SCHEMAS, DATABASE_COLLECTIONS } from "@/constants/databaseSchema";

type ValueType = "string" | "number" | "boolean" | "json" | "date";
type DateMode = "null" | "current" | "custom";

const VALUE_TYPES = [
  { value: "string", label: "Text" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Yes / no" },
  { value: "json", label: "JSON (object or list)" },
  { value: "date", label: "Date" },
];
const FIRST_VALUE: Record<ValueType, string> = { string: "", number: "", boolean: "false", json: "{}", date: "__CURRENT__" };
const DATE_VALUE: Record<DateMode, string> = { null: "__NULL__", current: "__CURRENT__", custom: "" };

const START = {
  operationType: "add" as "add" | "remove",
  fieldName: "",
  valueType: "string" as ValueType,
  defaultValue: "",
  shouldBackup: true,
};

const getListNames = (collection: string) => Object.keys((COLLECTION_SCHEMAS as any)[collection]?.arrayOfObjects || {});

// How one record looks afterwards. For a list the field goes into every entry.
function getPreview(collection: string, path: string, value: string) {
  const [root, ...rest] = path.trim().split(".");
  const inner = rest.reduceRight<any>((child, part) => ({ [part]: child }), value);
  return JSON.stringify({ "...": "...", [root]: rest.length > 0 && getListNames(collection).includes(root) ? [inner] : inner }, null, 2);
}

export default function MigrationPage() {
  const [tab, setTab] = useState<"migrate" | "restore">("migrate");
  const [collection, setCollection] = useState<string>("beneficiaries");
  const [form, setForm] = useState(START);
  const [dateMode, setDateMode] = useState<DateMode>("current");
  const [backups, setBackups] = useState<string[] | null>(null);
  const [reload, setReload] = useState(0); // Counts up to load the backups again
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (tab !== "restore") return;
    let stillWanted = true;
    getBackups(collection).then(
      (list) => stillWanted && setBackups(list),
      () => stillWanted && showMessage("The backups could not be loaded.")
    );
    return () => { stillWanted = false; };
  }, [tab, collection, reload]);

  const set = (change: Partial<typeof START>) => setForm((old) => ({ ...old, ...change }));
  const isRemove = form.operationType === "remove";

  // One question, then the action, then its result on screen
  const run = async (question: string, confirmLabel: string, action: () => Promise<{ success: boolean; message: string }>) => {
    if (!(await askConfirm(question, { confirmLabel, danger: true }))) return;
    setLoading(true);
    setStatus(null);
    try {
      const result = await action();
      setStatus(result);
      if (result.success) {
        setForm({ ...START, operationType: form.operationType });
        setDateMode("current");
        setReload(reload + 1);
      }
    } catch {
      setStatus({ success: false, message: "The server did not answer. Check the data before you try again." });
    }
    setLoading(false);
    window.scrollTo({ top: 0 });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const what = isRemove
      ? `Remove "${form.fieldName}" and its values from every record in ${collection}?`
      : `Set "${form.fieldName}" in every record of ${collection}? Values already there are overwritten.`;
    run(`${what}\n\n${form.shouldBackup ? "A backup is made first." : "NO BACKUP is made. This cannot be undone."}`, isRemove ? "Yes, remove" : "Yes, set", () =>
      executeDynamicMigration({ ...form, fieldName: form.fieldName.trim(), collectionName: collection } as any)
    );
  };

  const nestedNames = [...getListNames(collection), ...Object.keys((COLLECTION_SCHEMAS as any)[collection]?.objects || {})];

  return (
    <ToolPage
      title="Database sync"
      subtitle="Add or remove a field, restore a backup"
      backTo="/"
      warning="This changes every record of a collection at once."
    >
      {status && (
        <div role="status">
          <Notice tone={status.success ? "success" : "danger"} icon={status.success ? CheckCircle2 : XCircle} title={status.success ? "Done" : "Failed"}>
            {status.message}
          </Notice>
        </div>
      )}
      <Segmented
        label="Task"
        value={tab}
        onChange={(value) => { setTab(value); setStatus(null); setBackups(null); }}
        options={[{ value: "migrate", label: "Change fields" }, { value: "restore", label: "Backups" }]}
      />
      <SelectField
        label="Collection"
        value={collection}
        onChange={(value) => { setCollection(value); setBackups(null); }}
        options={DATABASE_COLLECTIONS.map((name) => ({ value: name, label: name }))}
      />

      {tab === "migrate" && (
        <form onSubmit={handleSubmit}>
          <Card className="space-y-4">
            <Segmented
              label="Action"
              value={form.operationType}
              onChange={(operationType) => set({ operationType })}
              options={[{ value: "add", label: "Set a field" }, { value: "remove", label: "Remove a field" }]}
            />
            <TextField label="Field name" required placeholder="approvedAt" value={form.fieldName} onChange={(e) => set({ fieldName: e.target.value })} />
            {nestedNames.length > 0 && (
              <p className="text-base text-gray-600 dark:text-gray-300 break-words">
                For a field inside another one, write it with a dot: {nestedNames.map((name) => `${name}.field`).join(", ")}.
              </p>
            )}
            {!isRemove && (
              <>
                <SelectField
                  label="Type"
                  value={form.valueType}
                  options={VALUE_TYPES}
                  onChange={(value) => { set({ valueType: value as ValueType, defaultValue: FIRST_VALUE[value as ValueType] }); setDateMode("current"); }}
                />
                {form.valueType === "date" && (
                  <Segmented
                    label="Date"
                    value={dateMode}
                    onChange={(mode) => { setDateMode(mode); set({ defaultValue: DATE_VALUE[mode] }); }}
                    options={[{ value: "null", label: "Empty" }, { value: "current", label: "Now" }, { value: "custom", label: "Choose" }]}
                  />
                )}
                {form.valueType === "boolean" ? (
                  <SelectField label="Value" value={form.defaultValue} options={[{ value: "false", label: "No" }, { value: "true", label: "Yes" }]} onChange={(defaultValue) => set({ defaultValue })} />
                ) : (
                  (form.valueType !== "date" || dateMode === "custom") && (
                    <TextField
                      label="Value"
                      type={form.valueType === "date" ? "datetime-local" : form.valueType === "number" ? "number" : "text"}
                      step="any"
                      required={form.valueType === "date"}
                      value={form.defaultValue}
                      onChange={(e) => set({ defaultValue: e.target.value })}
                    />
                  )
                )}
              </>
            )}
            {form.fieldName.trim() && (
              <div>
                <p className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  {isRemove ? "This field disappears from every record" : "Every record gets"}
                </p>
                <pre className="p-4 rounded-2xl overflow-x-auto bg-gray-100 dark:bg-gray-950 text-sm font-mono text-gray-800 dark:text-gray-200">
                  {getPreview(collection, form.fieldName, isRemove ? "removed" : { __CURRENT__: "now", __NULL__: "empty" }[form.defaultValue] ?? form.defaultValue)}
                </pre>
              </div>
            )}
            <SwitchField label="Make a backup first" checked={form.shouldBackup} onChange={(shouldBackup) => set({ shouldBackup })} />
            <Button type="submit" variant="danger" loading={loading} disabled={!form.fieldName.trim()}>
              {isRemove ? "Remove from every record" : "Set in every record"}
            </Button>
          </Card>
        </form>
      )}

      {tab === "restore" && (
        <>
          {!backups && <ListSkeleton rows={3} />}
          {backups?.length === 0 && <EmptyState icon={History} title="No backups">Backups of {collection} appear here.</EmptyState>}
          <ul className="space-y-3">
            {backups?.map((name) => (
              <li key={name}>
                <Card className="flex flex-wrap items-center gap-3">
                  <p className="flex-1 basis-60 min-w-0 text-base font-medium text-gray-900 dark:text-white break-words">{name}</p>
                  <Button
                    variant="secondary"
                    icon={RotateCcw}
                    className="w-auto min-h-11 rounded-xl"
                    disabled={loading}
                    onClick={() =>
                      run(`Replace all current data in ${collection} with ${name}?\n\nEverything added or changed since then is lost.`, "Yes, restore", () => restoreBackup(collection, name))
                    }
                  >
                    Restore
                  </Button>
                  <IconButton
                    icon={Trash2}
                    label={`Delete ${name}`}
                    disabled={loading}
                    onClick={() => run(`Delete the backup ${name} for good?`, "Yes, delete", () => deleteBackup(name))}
                  />
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </ToolPage>
  );
}
