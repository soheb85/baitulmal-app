/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { executeRawQuery } from "@/app/actions/admin/dbConsoleActions";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { SelectField, TextAreaField } from "@/components/ui/Field";
import { askConfirm } from "@/components/ui/Feedback";

type Operation = "find" | "findOne" | "countDocuments" | "updateMany" | "deleteMany";

const COLLECTIONS = [
  { value: "Beneficiary", label: "Families" },
  { value: "User", label: "Users" },
  { value: "WebConfig", label: "App settings" },
  { value: "AuditLog", label: "Audit log" },
];
const OPERATIONS = [
  { value: "find", label: "Find (first 50)" },
  { value: "findOne", label: "Find one" },
  { value: "countDocuments", label: "Count" },
  { value: "updateMany", label: "Update many" },
  { value: "deleteMany", label: "Delete many" },
];

function getJsonError(text: string) {
  try {
    if (text.trim()) JSON.parse(text);
    return "";
  } catch (e: any) {
    return `Not valid JSON: ${e.message}`;
  }
}

export default function DatabaseConsolePage() {
  const [collection, setCollection] = useState("Beneficiary");
  const [operation, setOperation] = useState<Operation>("find");
  const [filter, setFilter] = useState('{\n  "status": "ACTIVE"\n}');
  const [update, setUpdate] = useState('{\n  "$set": { }\n}');
  const [output, setOutput] = useState<{ text: string; isError: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const isUpdate = operation === "updateMany";
  const filterError = getJsonError(filter);
  const updateError = isUpdate ? getJsonError(update) : "";

  const run = async () => {
    // Say how many records are hit before anything is changed
    if (isUpdate || operation === "deleteMany") {
      const count = await executeRawQuery(collection, "countDocuments", filter);
      if (!count.success) return setOutput({ text: count.message, isError: true });
      const question = `${isUpdate ? "Change" : "Delete"} ${count.data} records in ${collection}?\n\nThis cannot be undone.`;
      if (!(await askConfirm(question, { confirmLabel: isUpdate ? "Yes, change" : "Yes, delete", danger: true }))) return;
    }
    const result = await executeRawQuery(collection, operation, filter, isUpdate ? update : undefined);
    setOutput(result.success ? { text: JSON.stringify(result.data, null, 2), isError: false } : { text: result.message, isError: true });
  };

  const handleRun = async () => {
    setLoading(true);
    setOutput(null);
    try {
      await run();
    } catch {
      setOutput({ text: "The server did not answer. Please try again.", isError: true });
    }
    setLoading(false);
  };

  return (
    <ToolPage
      title="Database console"
      subtitle="Raw queries"
      width="wide"
      warning="A wrong update or delete destroys data for good. Make a full backup first."
    >
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <Card title="Query" className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <SelectField label="Collection" value={collection} options={COLLECTIONS} onChange={setCollection} />
            <SelectField label="Operation" value={operation} options={OPERATIONS} onChange={(value) => setOperation(value as Operation)} />
          </div>
          <TextAreaField label="Filter (JSON)" rows={7} spellCheck={false} className="font-mono" value={filter} onChange={setFilter} error={filterError} />
          {isUpdate && (
            <TextAreaField label="Update (JSON)" rows={5} spellCheck={false} className="font-mono" value={update} onChange={setUpdate} error={updateError} />
          )}
          <Button
            icon={Play}
            variant={isUpdate || operation === "deleteMany" ? "danger" : "primary"}
            loading={loading}
            disabled={Boolean(filterError || updateError)}
            onClick={handleRun}
          >
            Run
          </Button>
        </Card>
        <Card title="Result">
          {output ? (
            <pre
              role={output.isError ? "alert" : "status"}
              className={`max-h-[65dvh] overflow-auto text-sm font-mono whitespace-pre-wrap break-words ${
                output.isError ? "text-red-700 dark:text-red-400" : "text-gray-800 dark:text-gray-200"
              }`}
            >
              {output.text}
            </pre>
          ) : (
            <p className="text-base text-gray-500 dark:text-gray-400">Run a query to see the result.</p>
          )}
        </Card>
      </div>
    </ToolPage>
  );
}
