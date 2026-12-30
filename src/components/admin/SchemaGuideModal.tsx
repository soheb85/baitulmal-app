"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { addSchemaField, deleteSchemaField, fetchSchemaFields } from "@/app/actions/admin/schemaGuideActions";
import Button from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Field";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import IconButton from "@/components/ui/IconButton";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Modal from "@/components/ui/Modal";
import TextField from "@/components/ui/TextField";

type GuideField = { _id: string; category: string; fieldKey: string; fieldType: string; hint?: string };

const TYPES = ["String", "Number", "Boolean", "Date", "Array", "Enum"].map((type) => ({ value: type, label: type }));
const NEW_FIELD = { category: "Custom fields", colorTheme: "indigo", fieldKey: "", fieldType: "String", hint: "" };

function GuideContent({ onClose }: { onClose: () => void }) {
  const [fields, setFields] = useState<GuideField[] | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newField, setNewField] = useState(NEW_FIELD);
  const [error, setError] = useState("");

  const load = async () => {
    const result = await fetchSchemaFields();
    setFields(result.success ? result.data : []);
    if (!result.success) setError(result.message || "The guide could not be loaded.");
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the answer arrives
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newField.fieldKey.trim()) return setError("Enter the field name.");
    const result = await addSchemaField(newField);
    if (!result.success) return setError(result.message || "The field could not be saved.");
    setError("");
    setNewField(NEW_FIELD);
    setIsAdding(false);
    await load();
  };

  const handleDelete = async (field: GuideField) => {
    if (!(await askConfirm(`Remove ${field.fieldKey} from the guide? The families are not changed.`, { confirmLabel: "Yes, remove", danger: true }))) return;
    const result = await deleteSchemaField(field._id);
    if (!result.success) showMessage(result.message);
    await load();
  };

  const categories = [...new Set((fields || []).map((field) => field.category))];

  return (
    <>
      <div className="flex items-center gap-2 p-4 border-b border-gray-200 dark:border-gray-800">
        <h2 className="flex-1 text-xl font-bold">Field guide</h2>
        <IconButton icon={Plus} label="Add a field" onClick={() => setIsAdding(!isAdding)} />
        <IconButton icon={X} label="Close" onClick={onClose} />
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {error && <p role="alert" className="text-base font-medium text-red-600 dark:text-red-400">{error}</p>}
        {isAdding && (
          <form onSubmit={handleAdd} className="space-y-3">
            <TextField label="Field name in the database" value={newField.fieldKey} onChange={(e) => setNewField({ ...newField, fieldKey: e.target.value })} />
            <SelectField label="Type" options={TYPES} value={newField.fieldType} onChange={(fieldType) => setNewField({ ...newField, fieldType })} />
            <TextField label="Heading" value={newField.category} onChange={(e) => setNewField({ ...newField, category: e.target.value })} />
            <TextField label="Hint (optional)" value={newField.hint} onChange={(e) => setNewField({ ...newField, hint: e.target.value })} />
            <Button type="submit">Save</Button>
          </form>
        )}
        {!fields && <ListSkeleton />}
        {categories.map((category) => (
          <section key={category}>
            <h3 className="mb-1 text-base font-semibold">{category}</h3>
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {fields?.filter((field) => field.category === category).map((field) => (
                <li key={field._id} className="py-2 flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-mono break-words">{field.fieldKey}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{[field.fieldType, field.hint].filter(Boolean).join(" · ")}</p>
                  </div>
                  <IconButton icon={Trash2} label={`Remove ${field.fieldKey}`} onClick={() => handleDelete(field)} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

// The names and types of the fields in the database
export default function SchemaGuideModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Modal open={isOpen} onClose={onClose} label="Field guide" layout="panel">
      <GuideContent onClose={onClose} />
    </Modal>
  );
}
