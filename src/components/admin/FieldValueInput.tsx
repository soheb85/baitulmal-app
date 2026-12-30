"use client";

import { SelectField } from "@/components/ui/Field";
import TextField from "@/components/ui/TextField";
import type { OverrideField } from "@/constants/overrideFields";
import { getCycleEnd } from "@/lib/cycle";
import { formatDate, formatLabel, toOptions } from "@/lib/format";

const YES_NO = [{ value: "true", label: "Yes" }, { value: "false", label: "No" }];

/* eslint-disable @typescript-eslint/no-explicit-any */

// Database value -> text for the input
export const toInputText = (field: OverrideField, value: any) => {
  if (value === null || value === undefined) return "";
  return field.type === "date" ? new Date(value).toISOString().split("T")[0] : String(value);
};

// Text from the input -> database value. An empty input empties the field.
export const toFieldValue = (field: OverrideField, text: string) => {
  if (text === "") return null;
  if (field.type === "boolean") return text === "true";
  if (field.type === "number") return Number(text);
  if (field.type === "date") return new Date(text);
  return text;
};

// How a value is shown on screen
export const showFieldValue = (field: OverrideField, value: any) => {
  if (value === null || value === undefined || value === "") return "Empty";
  if (field.type === "boolean") return value === true || value === "true" ? "Yes" : "No";
  if (field.type === "date") return formatDate(value);
  return field.type === "select" ? formatLabel(String(value)) : String(value);
};

type FieldValueInputProps = { field: OverrideField; value: string; onChange: (value: string) => void; emptyLabel?: string };

export default function FieldValueInput({ field, value, onChange, emptyLabel = "Empty" }: FieldValueInputProps) {
  const options = field.type === "boolean" ? YES_NO : toOptions(field.options || []);
  return (
    <div className="space-y-2">
      {field.type === "boolean" || field.type === "select" ? (
        <SelectField label="New value" value={value} onChange={onChange} options={[{ value: "", label: emptyLabel }, ...options]} />
      ) : (
        <TextField label="New value" type={field.type} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {field.key === "verificationCycle.startDate" && value && (
        <p className="text-base text-gray-600 dark:text-gray-300">
          The cycle end is set to {formatDate(getCycleEnd(value))}, and an extra year is removed.
        </p>
      )}
    </div>
  );
}
