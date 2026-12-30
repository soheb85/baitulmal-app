"use client";

import { Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import { SelectField, type Option } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import TextField from "@/components/ui/TextField";

export type Rule = { field: string; operator: string; value: string; customField?: string };

type RuleEditorProps = {
  rules: Rule[];
  onChange: (rules: Rule[]) => void;
  newRule: Rule;
  fields: Option[];
  operators: Option[];
  getChoices?: (field: string) => Option[] | undefined; // Fields with fixed values get a list
};

export const CUSTOM_FIELD = "CUSTOM";

// Conditions that find records. All of them must match.
export default function RuleEditor({ rules, onChange, newRule, fields, operators, getChoices }: RuleEditorProps) {
  const update = (index: number, change: Partial<Rule>) =>
    onChange(rules.map((rule, i) => (i === index ? { ...rule, ...change } : rule)));

  return (
    <div className="space-y-3">
      {rules.map((rule, index) => {
        const choices = getChoices?.(rule.field);
        return (
          <fieldset key={index} className="p-4 space-y-3 rounded-2xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800">
            <div className="flex items-end gap-2">
              <div className="flex-1 min-w-0">
                <SelectField label={`Condition ${index + 1}`} value={rule.field} options={fields} onChange={(field) => update(index, { field, value: "" })} />
              </div>
              {rules.length > 1 && (
                <IconButton icon={Trash2} label={`Remove condition ${index + 1}`} onClick={() => onChange(rules.filter((_, i) => i !== index))} />
              )}
            </div>
            {rule.field === CUSTOM_FIELD && (
              <TextField label="Field name in the database" placeholder="createdAt" value={rule.customField || ""} onChange={(e) => update(index, { customField: e.target.value })} />
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              <SelectField label="Must be" value={rule.operator} options={operators} onChange={(operator) => update(index, { operator })} />
              {choices ? (
                <SelectField label="Value" value={rule.value} options={[{ value: "", label: "Choose..." }, ...choices]} onChange={(value) => update(index, { value })} />
              ) : (
                <TextField label="Value" placeholder="Dates as DD/MM/YYYY" value={rule.value} onChange={(e) => update(index, { value: e.target.value })} />
              )}
            </div>
          </fieldset>
        );
      })}
      <Button type="button" variant="secondary" icon={Plus} className="min-h-11 rounded-xl" onClick={() => onChange([...rules, newRule])}>
        Add condition
      </Button>
    </div>
  );
}
