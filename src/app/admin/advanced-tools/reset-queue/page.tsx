/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { resetDailyQueue, resetSingleUserQueue } from "@/app/actions/admin/queueActions";
import FamilyPicker from "@/components/admin/FamilyPicker";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import DetailRow from "@/components/ui/DetailRow";
import { SwitchField } from "@/components/ui/Field";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import Segmented from "@/components/ui/Segmented";
import TextField from "@/components/ui/TextField";
import { formatLabel } from "@/lib/format";
import { getQueueDate } from "@/lib/queue";

type Mode = "DATE" | "FAMILY";

export default function ResetQueuePage() {
  const [mode, setMode] = useState<Mode>("DATE");
  const [date, setDate] = useState(getQueueDate);
  const [resetCounter, setResetCounter] = useState(false);
  const [family, setFamily] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState("");

  const handleResetDate = async () => {
    const question = `Clear every waiting token of ${date}? These families must check in again.${resetCounter ? "\n\nThe next check-in gets token 1." : ""}`;
    if (!(await askConfirm(question, { confirmLabel: "Clear queue", danger: true }))) return;
    setSaving(true);
    const reset = await resetDailyQueue(date, resetCounter);
    setSaving(false);
    if (!reset.success) return showMessage(reset.message);
    setResult(`${reset.clearedCount} waiting families cleared from ${date}.${resetCounter ? " The counter starts at 1 again." : ""}`);
  };

  const handleResetFamily = async () => {
    if (!(await askConfirm(`Clear the token of ${family.fullName}?`, { confirmLabel: "Clear token", danger: true }))) return;
    setSaving(true);
    const reset = await resetSingleUserQueue(family._id);
    setSaving(false);
    if (!reset.success) return showMessage(reset.message);
    setResult(reset.message);
    setFamily(null);
  };

  return (
    <ToolPage title="Reset daily queue" subtitle="Clear tokens that are stuck" result={result}>
      <Segmented
        label="What to clear"
        value={mode}
        onChange={(value) => { setMode(value); setResult(""); }}
        options={[{ value: "DATE", label: "A whole day" }, { value: "FAMILY", label: "One family" }]}
      />

      {mode === "DATE" && (
        <Card className="space-y-4">
          <p className="text-base text-gray-600 dark:text-gray-300">
            Clears everyone who is still waiting on this date. Families who already got their ration stay as they are.
          </p>
          <TextField label="Queue date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <SwitchField label="Start again at token 1" description="Otherwise the numbers go on" checked={resetCounter} onChange={setResetCounter} />
          <Button variant="danger" icon={RotateCcw} loading={saving} disabled={!date} onClick={handleResetDate}>Clear this queue</Button>
        </Card>
      )}

      {mode === "FAMILY" && (
        <>
          <FamilyPicker family={family} onPick={(picked) => { setFamily(picked); if (picked) setResult(""); }} />
          {family && (
            <Card title="Queue record" className="space-y-4">
              <dl>
                <DetailRow label="Status">{family.todayStatus?.status ? formatLabel(family.todayStatus.status) : "Not in the queue"}</DetailRow>
                <DetailRow label="Token">{family.todayStatus?.tokenNumber || "None"}</DetailRow>
                <DetailRow label="Queue date">{family.todayStatus?.queueDate || "None"}</DetailRow>
              </dl>
              <Button variant="danger" icon={RotateCcw} loading={saving} disabled={!family.todayStatus?.status} onClick={handleResetFamily}>
                {family.todayStatus?.status ? "Clear this token" : "Nothing to clear"}
              </Button>
            </Card>
          )}
        </>
      )}
    </ToolPage>
  );
}
