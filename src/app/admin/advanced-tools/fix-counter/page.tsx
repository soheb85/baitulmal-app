"use client";

import { useEffect, useState } from "react";
import { getDailyCounter, setDailyCounter } from "@/app/actions/admin/queueActions";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import Stat from "@/components/ui/Stat";
import TextField from "@/components/ui/TextField";
import { getQueueDate } from "@/lib/queue";

export default function FixCounterPage() {
  const [date, setDate] = useState(getQueueDate);
  const [current, setCurrent] = useState<number | null>(null); // null while loading
  const [typed, setTyped] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState("");

  useEffect(() => {
    let stillWanted = true;
    getDailyCounter(date).then((counter) => {
      if (!stillWanted) return;
      if (!counter.success) return showMessage(counter.message);
      setCurrent(counter.seq ?? 0);
      setTyped(String(counter.seq ?? 0));
    });
    return () => { stillWanted = false; };
  }, [date]);

  const next = Number(typed);

  const handleSave = async () => {
    const question = `Set the counter of ${date} from ${current} to ${next}?\nThe next family gets token ${next + 1}.`;
    const warning = next < (current ?? 0) ? "\n\nThe number goes down, so tokens already given today can be given a second time." : "";
    if (!(await askConfirm(question + warning, { confirmLabel: "Set counter", danger: Boolean(warning) }))) return;
    setSaving(true);
    const saved = await setDailyCounter(date, next);
    setSaving(false);
    if (!saved.success) return showMessage(saved.message);
    setCurrent(next);
    setResult(saved.message);
  };

  return (
    <ToolPage title="Fix token counter" subtitle="When tokens get the wrong number" result={result}>
      <Card className="space-y-5">
        <TextField
          label="Queue date"
          type="date"
          value={date}
          onChange={(e) => {
            if (!e.target.value) return;
            setDate(e.target.value);
            setCurrent(null);
            setResult("");
          }}
        />
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Last token given" value={current ?? "..."} />
          <Stat label="Next token will be" value={current === null || typed === "" ? "..." : next + 1} />
        </div>
        <TextField
          label="Set the last token to"
          inputMode="numeric"
          disabled={current === null} // Loading fills this in, and would replace what was typed
          value={typed}
          onChange={(e) => setTyped(e.target.value.replace(/\D/g, "").slice(0, 5))}
        />
        <Button loading={saving} disabled={current === null || typed === "" || next === current} onClick={handleSave}>Set counter</Button>
      </Card>
    </ToolPage>
  );
}
