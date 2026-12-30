import { cn } from "@/lib/utils";

// Rations of the current verification: a filled dot for each one taken, with the same in words
export default function RationDots({ taken, limit }: { taken: number; limit: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
      <span aria-hidden className="flex gap-1">
        {Array.from({ length: Math.max(limit, taken) }, (_, i) => (
          <span key={i} className={cn("w-2.5 h-2.5 rounded-full", i < taken ? "bg-green-600 dark:bg-green-400" : "border border-gray-400 dark:border-gray-500")} />
        ))}
      </span>
      {taken} of {limit} rations
    </span>
  );
}
