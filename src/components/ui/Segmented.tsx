import { cn } from "@/lib/utils";

type SegmentedProps<T extends string> = {
  label: string; // Read out by screen readers
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

// One choice out of a few, shown side by side. Also used as tabs.
export default function Segmented<T extends string>({ label, options, value, onChange, className }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("flex p-1 rounded-2xl bg-gray-200/70 dark:bg-gray-800", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex-1 min-w-0 min-h-11 px-2 rounded-xl text-sm sm:text-base font-medium truncate transition",
            option.value === value
              ? "bg-white dark:bg-gray-950 text-green-800 dark:text-green-300 font-semibold shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
