"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import Button from "@/components/ui/Button";
import { allowExtraYear } from "@/app/actions/distributionActions";
import { askConfirm, showMessage } from "@/components/ui/Feedback";

// Super admin only (the server checks this too)
export default function ExtraYearButton({ id, onDone }: { id: string; onDone: () => void | Promise<void> }) {
  const [saving, setSaving] = useState(false);

  const handleClick = async () => {
    if (!(await askConfirm("Allow this family one more year of ration without re-verification?"))) return;
    setSaving(true);
    const res = await allowExtraYear(id);
    if (res.success) await onDone();
    else showMessage(res.message);
    setSaving(false);
  };

  return (
    <Button type="button" variant="secondary" icon={CalendarPlus} loading={saving} onClick={handleClick}>
      Allow Next Year Also
    </Button>
  );
}
