"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { Download } from "lucide-react";
import { fetchAllDataForExport, getExportCount } from "@/app/actions/admin/exportActions";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { showMessage } from "@/components/ui/Feedback";
import Stat from "@/components/ui/Stat";

export default function ExportDataPage() {
  const [total, setTotal] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState("");

  useEffect(() => {
    getExportCount().then((count) => {
      if (count.success) setTotal(count.count ?? 0);
      else showMessage(count.message);
    });
  }, []);

  const handleExport = async () => {
    setExporting(true);
    setResult("");
    try {
      const exported = await fetchAllDataForExport();
      if (exported.success && exported.data) {
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(exported.data), "Beneficiaries Backup");
        const fileName = `Anwarul_Quran_Backup_${new Date().toISOString().split("T")[0]}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        setResult(`${fileName} is in your downloads.`);
      } else {
        showMessage(exported.message);
      }
    } catch {
      showMessage("The Excel file could not be created.");
    }
    setExporting(false);
  };

  return (
    <ToolPage title="Full backup" subtitle="Save all families to an Excel file" result={result}>
      <Card className="space-y-5">
        <Stat label="Families in the file" value={total ?? "..."} />
        <p className="text-base text-gray-600 dark:text-gray-300">
          Make a backup before you delete or change many records. The file holds full Aadhaar and mobile numbers, so keep it in a safe place.
        </p>
        <Button icon={Download} loading={exporting} disabled={!total} onClick={handleExport}>Download Excel backup</Button>
      </Card>
    </ToolPage>
  );
}
