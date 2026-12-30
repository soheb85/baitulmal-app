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
        "surface min-w-0 p-4 text-left",
        onClick && "surface-hover",
        active && "border-green-600 dark:border-green-500 bg-green-50 dark:bg-green-950"
      )}
    >
      <p className="text-3xl font-semibold leading-tight tracking-tight text-gray-900 dark:text-white truncate">{value}</p>
      <p className="mt-0.5 flex items-center gap-2 text-sm leading-tight text-gray-500 dark:text-gray-400">
        {tone && <span className={cn("w-2 h-2 shrink-0 rounded-full", DOTS[tone])} />}
        {label}
      </p>
    </Tag>
  );
}
