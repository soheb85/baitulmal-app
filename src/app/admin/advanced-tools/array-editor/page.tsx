/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { ListX, Trash2 } from "lucide-react";
import { getBeneficiaryArrays, removeArrayElement } from "@/app/actions/admin/arrayOperations";
import FamilyPicker from "@/components/admin/FamilyPicker";
import ToolPage from "@/components/admin/ToolPage";
import EmptyState from "@/components/ui/EmptyState";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import IconButton from "@/components/ui/IconButton";
import Segmented from "@/components/ui/Segmented";
import { formatDate, formatLabel } from "@/lib/format";

type ListName = "distributionHistory" | "familyMembersDetail" | "distributedYears" | "problems";
type Entry = { matchKey: string; matchValue: any; title: string; text?: string };

const LISTS: { value: ListName; label: string }[] = [
  { value: "distributionHistory", label: "History" },
  { value: "distributedYears", label: "Years" },
  { value: "familyMembersDetail", label: "Members" },
  { value: "problems", label: "Problems" },
];

function getEntries(family: any, list: ListName): Entry[] {
  return family[list].map((item: any) => {
    if (list === "distributionHistory") {
      return { matchKey: "_id", matchValue: item._id, title: `Ration ${item.year}`, text: `${formatDate(item.date)} · Token ${item.tokenNumber || "none"}` };
    }
    if (list === "familyMembersDetail") {
      return { matchKey: "_id", matchValue: item._id, title: item.name, text: `${formatLabel(item.relation)} · Age ${item.age}` };
    }
    return { matchKey: "", matchValue: item, title: list === "distributedYears" ? `Ration year ${item}` : String(item) };
  });
}

export default function ListEditorPage() {
  const [family, setFamily] = useState<any>(null);
  const [list, setList] = useState<ListName>("distributionHistory");
  const [saving, setSaving] = useState(false);

  const load = async (id: string) => {
    const result = await getBeneficiaryArrays(id);
    if (result.success) setFamily(result.data);
    else showMessage(result.message);
  };

  const handleRemove = async (entry: Entry) => {
    const extra =
      list === "distributedYears" ? "\n\nThe family can then collect one more ration in this cycle."
      : list === "distributionHistory" ? "\n\nThe ration year stays. Remove it under Years as well if the ration was never given."
      : "";
    if (!(await askConfirm(`Remove "${entry.title}" from ${family.fullName}?${extra}`, { confirmLabel: "Yes, remove", danger: true }))) return;
    setSaving(true);
    const result = await removeArrayElement(family._id, list, entry.matchKey, entry.matchValue);
    if (result.success) {
      await load(family._id);
      showMessage("Entry removed.", "success");
    } else {
      showMessage(result.message);
    }
    setSaving(false);
  };

  const entries = family ? getEntries(family, list) : [];

  return (
    <ToolPage title="List editor" subtitle="Remove single entries from a family">
      <FamilyPicker family={family} onPick={(picked) => (picked ? load(picked._id) : setFamily(null))} />
      {family && (
        <>
          <Segmented
            label="List"
            value={list}
            onChange={setList}
            options={LISTS.map((item) => ({ ...item, label: `${item.label} (${family[item.value].length})` }))}
            className="max-sm:grid max-sm:grid-cols-2"
          />
          {entries.length === 0 ? (
            <EmptyState icon={ListX} title="This list is empty" />
          ) : (
            <ul className="divide-y divide-gray-200 dark:divide-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              {entries.map((entry, index) => (
                <li key={index} className="p-4 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold text-gray-900 dark:text-white break-words">{entry.title}</p>
                    {entry.text && <p className="text-sm text-gray-500 dark:text-gray-400">{entry.text}</p>}
                  </div>
                  <IconButton icon={Trash2} label={`Remove ${entry.title}`} disabled={saving} onClick={() => handleRemove(entry)} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </ToolPage>
  );
}
