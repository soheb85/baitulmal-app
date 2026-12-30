/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { overrideField } from "@/app/actions/admin/overrideAction";
import FamilyPicker from "@/components/admin/FamilyPicker";
import FieldValueInput, { showFieldValue, toFieldValue, toInputText } from "@/components/admin/FieldValueInput";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { showMessage } from "@/components/ui/Feedback";
import Modal from "@/components/ui/Modal";
import { HISTORY_FIELDS, MEMBER_FIELDS, OVERRIDE_GROUPS, type OverrideField } from "@/constants/overrideFields";

// "todayStatus.status" or "familyMembersDetail.0.name"
const getValue = (family: any, path: string) => path.split(".").reduce((value, part) => value?.[part], family);

type Group = { title: string; fields: OverrideField[] };

// Lists get one group per entry
const getListGroups = (family: any, list: string, fields: OverrideField[], getTitle: (item: any) => string): Group[] =>
  (family[list] || []).map((item: any, index: number) => ({
    title: getTitle(item),
    fields: fields.map((field) => ({ ...field, key: `${list}.${index}.${field.key}` })),
  }));

function EditForm({ family, field, onClose, onSaved }: { family: any; field: OverrideField; onClose: () => void; onSaved: (family: any) => void }) {
  const oldText = toInputText(field, getValue(family, field.key));
  const [text, setText] = useState(oldText);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const result = await overrideField(family._id, field.key, toFieldValue(field, text));
    setSaving(false);
    if (!result.success) return setError(result.message || "The field could not be saved.");
    onSaved(result.data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">{field.label}</h2>
        <p className="text-base text-gray-500 dark:text-gray-400 break-words">{family.fullName}</p>
      </div>
      <p className="text-base break-words">Now: <strong>{showFieldValue(field, getValue(family, field.key))}</strong></p>
      <FieldValueInput field={field} value={text} onChange={setText} />
      {text === "" && oldText !== "" && <p className="text-base font-medium text-amber-700 dark:text-amber-400">The field will be emptied.</p>}
      {error && <p role="alert" className="text-base font-medium text-red-600 dark:text-red-400 break-words">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={saving} disabled={text === oldText}>Change</Button>
      </div>
    </form>
  );
}

export default function DirectOverridePage() {
  const [family, setFamily] = useState<any>(null);
  const [field, setField] = useState<OverrideField | null>(null);

  const groups: Group[] = family
    ? [
        ...OVERRIDE_GROUPS,
        ...getListGroups(family, "familyMembersDetail", MEMBER_FIELDS, (member) => `Member: ${member.name}`),
        ...getListGroups(family, "distributionHistory", HISTORY_FIELDS, (item) => `Ration ${item.year}`),
      ]
    : [];

  return (
    <ToolPage
      title="Change one field"
      subtitle="For a single family"
      width="wide"
      warning="The new value is saved without the normal checks. For everyday corrections, edit the family instead."
    >
      <FamilyPicker family={family} onPick={setFamily} />
      {family && (
        <div className="md:columns-2 xl:columns-3 gap-4 [&>*]:mb-4 [&>*]:break-inside-avoid">
          {groups.map((group, index) => (
            <Card key={index} title={group.title}>
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {group.fields.map((item) => (
                  <li key={item.key}>
                    <button type="button" onClick={() => setField(item)} className="w-full min-h-13 py-2 flex items-center gap-3 text-left">
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm text-gray-500 dark:text-gray-400">{item.label}</span>
                        <span className="block text-base font-medium text-gray-900 dark:text-white break-words">
                          {showFieldValue(item, getValue(family, item.key))}
                        </span>
                      </span>
                      <Pencil className="w-4 h-4 shrink-0 text-gray-400" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
      <Modal open={Boolean(field)} onClose={() => setField(null)} label="Change field">
        {field && (
          <EditForm
            family={family}
            field={field}
            onClose={() => setField(null)}
            onSaved={(updated) => {
              setFamily(updated);
              setField(null);
              showMessage(`${field.label} changed.`, "success");
            }}
          />
        )}
      </Modal>
    </ToolPage>
  );
}
