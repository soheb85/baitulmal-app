import { cn } from "@/lib/utils";

const TONES = {
  green: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
  red: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
  amber: "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200",
  blue: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300",
  purple: "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300",
  gray: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export type BadgeTone = keyof typeof TONES;

export default function Badge({ tone = "gray", className, children }: { tone?: BadgeTone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 shrink-0 px-2.5 py-0.5 rounded-full text-sm font-medium whitespace-nowrap", TONES[tone], className)}>
      {children}
    </span>
  );
}
