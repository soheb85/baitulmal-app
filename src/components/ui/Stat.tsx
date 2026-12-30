import { cn } from "@/lib/utils";

const DOTS = { green: "bg-green-500", red: "bg-red-500", amber: "bg-amber-500", blue: "bg-blue-500", purple: "bg-purple-500", gray: "bg-gray-400" };

type StatProps = { label: string; value: React.ReactNode; tone?: keyof typeof DOTS; active?: boolean; onClick?: () => void };

// A number with its label. With onClick it works as a filter button.
export default function Stat({ label, value, tone, active, onClick }: StatProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      {...(onClick && { type: "button" as const, onClick, "aria-pressed": Boolean(active) })}
      className={cn(
        "min-w-0 p-4 text-left bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl transition",
        onClick && "hover:border-green-600",
        active && "border-green-600 dark:border-green-600 ring-2 ring-green-600/20"
      )}
    >
      <p className="text-2xl font-bold text-gray-900 dark:text-white truncate tabular-nums">{value}</p>
      <p className="mt-0.5 flex items-center gap-2 text-sm leading-tight text-gray-500 dark:text-gray-400">
        {tone && <span className={cn("w-2 h-2 shrink-0 rounded-full", DOTS[tone])} />}
        {label}
      </p>
    </Tag>
  );
}
