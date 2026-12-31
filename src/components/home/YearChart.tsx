import { getRationYear } from "@/lib/cycle";
import { cn } from "@/lib/utils";

// Rations given per year. Every column carries its number, so nothing depends on hovering.
export default function YearChart({ data }: { data: { year: number; count: number }[] }) {
  const highest = Math.max(1, ...data.map((item) => item.count));
  const thisYear = getRationYear();
  return (
    <ul className="h-48 flex items-stretch gap-2">
      {data.map(({ year, count }) => (
        <li key={year} aria-label={`${year}: ${count} rations`} className="group flex-1 min-w-0 flex flex-col">
          <div className="flex-1 flex flex-col items-center justify-end border-b border-gray-300 dark:border-gray-700">
            <span className="mb-1 text-sm font-medium text-gray-900 dark:text-white">{count.toLocaleString("en-IN")}</span>
            <div
              className="w-6 rounded-t bg-green-600 dark:bg-green-500 group-hover:bg-green-700 dark:group-hover:bg-green-400 transition-colors"
              style={{ height: `${(count / highest) * 82}%` }}
            />
          </div>
          <span className={cn("pt-2 text-center text-sm tabular-nums", year === thisYear ? "font-semibold text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400")}>
            {year}
          </span>
        </li>
      ))}
    </ul>
  );
}
