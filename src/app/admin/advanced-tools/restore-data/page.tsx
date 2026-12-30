/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { DatabaseBackup } from "lucide-react";
import { restoreDatabaseFromExcel } from "@/app/actions/admin/restoreActions";
import ExcelFilePicker, { type ExcelFile } from "@/components/admin/ExcelFilePicker";
import ProblemList from "@/components/admin/ProblemList";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import Stat from "@/components/ui/Stat";

export default function RestoreDataPage() {
  const [file, setFile] = useState<ExcelFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleRestore = async () => {
    if (!file) return;
    if (!(await askConfirm(`Restore ${file.rows.length} families from ${file.name}?\n\nTheir current records are overwritten.`, { confirmLabel: "Yes, restore", danger: true }))) return;
    setLoading(true);
    try {
      const restored = await restoreDatabaseFromExcel(file.rows);
      if (restored.success) {
        setResult(restored);
        setFile(null);
      } else {
        showMessage(restored.message);
      }
    } catch {
      showMessage("The restore did not finish. You can restore the same file again.");
    }
    setLoading(false);
  };

  return (
    <ToolPage
      title="Restore backup"
      subtitle="Load families from an Excel backup"
      warning="Families that are already in the app are overwritten with the data from the file. Use only a file made by Full backup."
    >
      <Card className="space-y-4">
        <ExcelFilePicker label="Choose the backup file" file={file} onChoose={(chosen) => { setFile(chosen); setResult(null); }} />
        <Button variant="danger" icon={DatabaseBackup} loading={loading} disabled={!file} onClick={handleRestore}>Restore</Button>
      </Card>

      {result && (
        <Card title="Restore finished" className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Restored" value={result.successCount} tone="green" />
            <Stat label="Failed" value={result.errorCount} tone="red" />
          </div>
          {result.errors?.length > 0 && <ProblemList problems={result.errors} />}
        </Card>
      )}
    </ToolPage>
  );
}
