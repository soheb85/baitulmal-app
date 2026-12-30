"use client";

import { useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { generateDynamicExcel, type ExcelBlueprint } from "@/app/actions/admin/advancedExportActions";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { SelectField, SwitchField } from "@/components/ui/Field";
import { showMessage } from "@/components/ui/Feedback";
import IconButton from "@/components/ui/IconButton";
import TextField from "@/components/ui/TextField";
import { COLLECTION_SCHEMAS } from "@/constants/databaseSchema";

const { flatFields, objects } = COLLECTION_SCHEMAS.beneficiaries;
const FIELD_OPTIONS = [
  { value: "", label: "Choose..." },
  { value: "index", label: "Row number" },
  ...[...flatFields, ...Object.entries(objects).flatMap(([name, fields]) => fields.map((field) => `${name}.${field}`))]
    .sort()
    .map((path) => ({ value: path, label: path })),
];
const FORMATS = [
  { value: "", label: "As it is" },
  { value: "uppercase", label: "Capitals" },
  { value: "aadhar", label: "Aadhaar (1234 5678)" },
  { value: "currency", label: "Rupees" },
  { value: "date", label: "Date" },
];

const ROW_COLORS: ExcelBlueprint["rowConditions"] = [
  { dbField: "status", operator: "equals", value: "BLACKLISTED", bgColor: "#FEE2E2", textColor: "#991B1B" },
  { dbField: "isException", operator: "equals", value: true, bgColor: "#FEF9C3", textColor: "#854D0E" },
];

const START: ExcelBlueprint = {
  fileName: "Custom_Report",
  headerTitle: "ANWARUL QURAN - OFFICIAL REPORT",
  headerRowsCount: 4,
  columnRowIndex: 5,
  dataStartRowIndex: 6,
  dbFilter: {}, // All families
  columns: [
    { header: "Sr No.", dbField: "index", width: 8, bold: true },
    { header: "Full Name", dbField: "fullName", width: 30, format: "uppercase" },
    { header: "Aadhaar", dbField: "aadharNumber", width: 20, format: "aadhar" },
    { header: "Mobile", dbField: "mobileNumber", width: 15 },
  ],
};

export default function ExcelBuilderPage() {
  const [report, setReport] = useState(START);
  const [useColors, setUseColors] = useState(true);
  const [loading, setLoading] = useState(false);

  const set = (change: Partial<ExcelBlueprint>) => setReport((old) => ({ ...old, ...change }));
  const setColumn = (index: number, change: Partial<ExcelBlueprint["columns"][number]>) =>
    set({ columns: report.columns.map((column, i) => (i === index ? { ...column, ...change } : column)) });

  const handleDownload = async () => {
    // The title fills the first rows, then come the column names, then the families
    if (report.columnRowIndex <= report.headerRowsCount || report.dataStartRowIndex <= report.columnRowIndex) {
      return showMessage("The rows overlap. The column names must come after the title, and the families after the column names.");
    }
    if (report.columns.some((column) => !column.dbField)) return showMessage("Choose what each column shows, or remove the empty ones.");

    setLoading(true);
    try {
      const file = await generateDynamicExcel({ ...report, rowConditions: useColors ? ROW_COLORS : undefined });
      if (file.success && file.fileBase64) {
        const link = document.createElement("a");
        link.href = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${file.fileBase64}`;
        link.download = file.fileName;
        link.click();
        showMessage("Report downloaded.", "success");
      } else {
        showMessage(file.message);
      }
    } catch {
      showMessage("The report could not be created.");
    }
    setLoading(false);
  };

  const rowField = (label: string, key: "headerRowsCount" | "columnRowIndex" | "dataStartRowIndex") => (
    <TextField label={label} type="number" min={key === "headerRowsCount" ? 0 : 1} value={report[key]} onChange={(e) => set({ [key]: Number(e.target.value) })} />
  );

  return (
    <ToolPage
      title="Excel builder"
      subtitle="Your own report of all families"
      bottomBar={<Button icon={Download} loading={loading} disabled={report.columns.length === 0} onClick={handleDownload}>Download Excel</Button>}
    >
      <Card title="Report" className="space-y-4">
        <TextField label="Title" value={report.headerTitle} onChange={(e) => set({ headerTitle: e.target.value })} />
        <TextField label="File name" value={report.fileName} onChange={(e) => set({ fileName: e.target.value })} />
        <div className="grid sm:grid-cols-3 gap-3">
          {rowField("Rows for the title", "headerRowsCount")}
          {rowField("Column names in row", "columnRowIndex")}
          {rowField("Families start in row", "dataStartRowIndex")}
        </div>
        <SwitchField label="Colour the rows" description="Blocked families red, special exceptions yellow" checked={useColors} onChange={setUseColors} />
      </Card>

      <Card title="Columns" className="space-y-3">
        {report.columns.map((column, index) => (
          <fieldset key={index} className="p-4 grid sm:grid-cols-2 gap-3 rounded-2xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800">
            <TextField label="Column name" value={column.header} onChange={(e) => setColumn(index, { header: e.target.value })} />
            <SelectField label="Shows" value={column.dbField} options={FIELD_OPTIONS} onChange={(dbField) => setColumn(index, { dbField })} />
            <SelectField label="Format" value={column.format || ""} options={FORMATS} onChange={(format) => setColumn(index, { format: format as typeof column.format })} />
            <div className="flex items-end gap-2">
              <div className="flex-1 min-w-0">
                <TextField label="Width" type="number" min={1} value={column.width} onChange={(e) => setColumn(index, { width: Number(e.target.value) })} />
              </div>
              <IconButton icon={Trash2} label={`Remove column ${column.header}`} onClick={() => set({ columns: report.columns.filter((_, i) => i !== index) })} />
            </div>
          </fieldset>
        ))}
        <Button variant="secondary" icon={Plus} className="min-h-11 rounded-xl" onClick={() => set({ columns: [...report.columns, { header: "New column", dbField: "", width: 15 }] })}>
          Add column
        </Button>
      </Card>
    </ToolPage>
  );
}
