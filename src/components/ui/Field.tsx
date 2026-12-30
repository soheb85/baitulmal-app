"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// text-base (16px) matters: iPhones zoom the whole page into inputs with smaller text
const CONTROL =
  "w-full px-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-base font-medium text-gray-900 dark:text-white placeholder:text-gray-400 placeholder:font-normal outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-600/15 disabled:opacity-60";

function Label({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <label htmlFor={id} className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
      {children}
    </label>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-sm font-medium text-red-600 dark:text-red-400">{children}</p>;
}

export type Option = { value: string; label: string; group?: string }; // Options with a group come under its heading

type SelectFieldProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> & {
  label: string;
  options: Option[];
  onChange: (value: string) => void;
};

export function SelectField({ label, options, onChange, className, ...props }: SelectFieldProps) {
  const id = useId();
  const groups = [...new Set(options.map((option) => option.group))];
  const renderOption = (option: Option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  );
  return (
    <div className="min-w-0">
      <Label id={id}>{label}</Label>
      <div className="relative">
        <select id={id} onChange={(e) => onChange(e.target.value)} className={cn(CONTROL, "h-13 pr-10 appearance-none truncate", className)} {...props}>
          {groups.map((group) => {
            const items = options.filter((option) => option.group === group).map(renderOption);
            return group ? <optgroup key={group} label={group}>{items}</optgroup> : items;
          })}
        </select>
        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}

type TextAreaFieldProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
  label: string;
  error?: string;
  onChange: (value: string) => void;
};

export function TextAreaField({ label, error, onChange, className, ...props }: TextAreaFieldProps) {
  const id = useId();
  return (
    <div className="min-w-0">
      <Label id={id}>{label}</Label>
      <textarea
        id={id}
        rows={3}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className={cn(CONTROL, "py-3 resize-y", error && "border-red-500 dark:border-red-500", className)}
        {...props}
      />
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  );
}

type SwitchFieldProps = { label: string; description?: string; checked: boolean; onChange: (checked: boolean) => void };

// An on/off setting. The whole row can be tapped.
export function SwitchField({ label, description, checked, onChange }: SwitchFieldProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full min-h-13 flex items-center gap-4 px-4 py-3 text-left rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
    >
      <span className="flex-1 min-w-0">
        <span className="block text-base font-medium text-gray-900 dark:text-white">{label}</span>
        {description && <span className="block mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</span>}
      </span>
      <span className={cn("w-12 h-7 shrink-0 p-1 rounded-full transition-colors", checked ? "bg-green-600" : "bg-gray-300 dark:bg-gray-700")}>
        <span className={cn("block w-5 h-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
      </span>
    </button>
  );
}
