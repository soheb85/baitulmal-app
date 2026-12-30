/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Download, FileUp } from "lucide-react";
import { bulkImportBeneficiaries } from "@/app/actions/admin/bulkImportAction";
import ExcelFilePicker, { type ExcelFile } from "@/components/admin/ExcelFilePicker";
import ProblemList from "@/components/admin/ProblemList";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import Stat from "@/components/ui/Stat";
import type { ImportRow } from "@/lib/importRow";

type Column = Exclude<keyof ImportRow, "rowNumber">;

// Column titles of the old sheets, in small letters. "reffered by" is how the sheets spell it.
const COLUMNS: Record<string, Column> = {
  "name": "name",
  "male/female": "gender",
  "mobile no.": "mobileNumber",
  "aadhaar no.": "aadharNumber",
  "address": "address",
  "area": "area",
  "referred by": "referredBy",
  "reffered by": "referredBy",
  "aid date": "aidDate",
  "remarks": "remarks",
};
const REQUIRED = ["Name", "Male/Female", "Mobile No.", "Aadhaar No.", "Address"];
const toKey = (title: string) => title.trim().toLowerCase();

function toImportRow(cells: any): ImportRow {
  // __rowNum__ comes from the Excel reader and counts from 0. Empty rows are left out of the
  // list, so counting the list would give the wrong row number.
  const row: ImportRow = { rowNumber: cells.__rowNum__ + 1 };
  for (const [title, value] of Object.entries(cells)) {
    const column = COLUMNS[toKey(title)];
    if (column) row[column] = value;
  }
  return row;
}

type Result = { fileName: string; successCount: number; skipCount: number; failedCount: number; problems: string[] };

export default function ExcelImportPage() {
  const [file, setFile] = useState<ExcelFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const handleChoose = (chosen: ExcelFile) => {
    const titles = new Set(chosen.rows.flatMap((row) => Object.keys(row).map(toKey)));
    const missing = REQUIRED.filter((title) => !titles.has(toKey(title)));
    if (missing.length > 0) return showMessage(`These columns are missing in the first sheet: ${missing.join(", ")}.`);
    setResult(null);
    setFile(chosen);
  };

  const handleImport = async () => {
    if (!file) return;
    if (!(await askConfirm(`Import ${file.rows.length} rows from ${file.name}?`, { confirmLabel: "Yes, import" }))) return;
    setLoading(true);
    try {
      const imported = await bulkImportBeneficiaries(file.rows.map(toImportRow), file.name);
      if (imported.success) {
        setResult({ ...(imported as Omit<Result, "fileName">), fileName: file.name });
        setFile(null);
      } else {
        showMessage(imported.message);
      }
    } catch {
      showMessage("The import did not finish. You can import the same file again: families already added are skipped.");
    }
    setLoading(false);
  };

  const downloadProblems = () => {
    if (!result) return;
    const url = URL.createObjectURL(new Blob([result.problems.join("\r\n")], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `Import problems ${result.fileName.replace(/\.xlsx?$/i, "")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPage title="Excel import" subtitle="Add families from the old sheets">
      <Card className="space-y-4">
        <p className="text-base text-gray-600 dark:text-gray-300">
          Every row becomes a special exception family with a new 3-year cycle. The pincode is read from the end of the Area. Families whose Aadhaar or mobile number is already registered are skipped.
        </p>
        <ExcelFilePicker label="Choose the old sheet" file={file} onChoose={handleChoose} />
        <Button icon={FileUp} loading={loading} disabled={!file} onClick={handleImport}>Import</Button>
      </Card>

      {result && (
        <Card title="Import finished" className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Added" value={result.successCount} tone="green" />
            <Stat label="Skipped" value={result.skipCount} />
            <Stat label="Failed" value={result.failedCount} tone="red" />
          </div>
          {result.problems.length > 0 && (
            <>
              <ProblemList problems={result.problems} />
              <Button variant="secondary" icon={Download} onClick={downloadProblems}>Save this list</Button>
            </>
          )}
        </Card>
      )}
    </ToolPage>
  );
}
