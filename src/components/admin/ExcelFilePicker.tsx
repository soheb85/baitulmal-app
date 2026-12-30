/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as XLSX from "xlsx";
import { FileUp } from "lucide-react";
import { showMessage } from "@/components/ui/Feedback";

export type ExcelFile = { name: string; rows: any[] };

// Reads the first sheet of the chosen file
export default function ExcelFilePicker({ label, file, onChoose }: { label: string; file: ExcelFile | null; onChoose: (file: ExcelFile) => void }) {
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    e.target.value = ""; // So the same file can be chosen again
    if (!chosen) return;
    try {
      const workbook = XLSX.read(await chosen.arrayBuffer(), { type: "array" });
      const rows = XLSX.utils.sheet_to_json<any>(workbook.Sheets[workbook.SheetNames[0]]);
      if (rows.length === 0) return showMessage("This file has no rows.");
      onChoose({ name: chosen.name, rows });
    } catch {
      showMessage("This file could not be read. Please choose an Excel file.");
    }
  };

  return (
    <label className="min-h-40 p-6 flex flex-col items-center justify-center gap-2 text-center rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 cursor-pointer focus-within:border-green-600 hover:border-green-600">
      <FileUp className="w-8 h-8 text-gray-400" />
      <span className="max-w-full text-base font-semibold text-gray-900 dark:text-white break-words">{file ? file.name : label}</span>
      <span className="text-base text-gray-500 dark:text-gray-400">{file ? `${file.rows.length} families in the file` : "Excel file (.xlsx)"}</span>
      <input type="file" accept=".xlsx, .xls" onChange={handleFile} className="sr-only" />
    </label>
  );
}
