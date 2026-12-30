import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  green: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  purple: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
  orange: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
  teal: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  gray: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

type MenuCardProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  tone: keyof typeof TONES;
  onClick: () => void;
  layout?: "row" | "tile";
  badge?: string;
};

// One menu entry: a full-width row, or a tile for two-column grids
export default function MenuCard({ icon: Icon, title, description, tone, onClick, layout = "row", badge }: MenuCardProps) {
  const isRow = layout === "row";
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative w-full p-4 text-left bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xs active:scale-[0.98] transition",
        isRow ? "flex items-center gap-4" : "flex flex-col gap-3"
      )}
    >
      <span className={cn("w-11 h-11 shrink-0 rounded-xl flex items-center justify-center", TONES[tone])}>
        <Icon className="w-5.5 h-5.5" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-base font-semibold leading-snug text-gray-900 dark:text-white">{title}</span>
        {description && <span className="block mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</span>}
      </span>
      {isRow && <ChevronRight className="w-5 h-5 shrink-0 text-gray-400" />}
      {badge && (
        <span className="absolute top-3 right-3 min-w-6 h-6 px-1.5 flex items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
          {badge}
        </span>
      )}
    </button>
  );
}
