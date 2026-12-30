import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPageCount, getPageNumbers } from "@/lib/pagination";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  pageSizes?: number[];
  onPageSizeChange?: (size: number) => void;
  keepScroll?: boolean; // For a list in the middle of a page
};

const BUTTON = "min-w-11 h-11 px-2 flex items-center justify-center rounded-xl text-base font-medium tabular-nums transition disabled:opacity-40";

export default function Pagination({ page, pageSize, total, onPageChange, pageSizes, onPageSizeChange, keepScroll }: PaginationProps) {
  if (total === 0) return null;
  const pageCount = getPageCount(total, pageSize);
  const goTo = (next: number) => {
    onPageChange(next);
    if (!keepScroll) window.scrollTo({ top: 0 });
  };

  return (
    <nav aria-label="Pages" className="flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
        <p>
          {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total}
        </p>
        {pageSizes && onPageSizeChange && (
          <label className="flex items-center gap-2">
            Per page
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-11 px-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-base text-gray-900 dark:text-white"
            >
              {pageSizes.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center gap-0.5 sm:gap-1">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => goTo(page - 1)} className={BUTTON}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          {getPageNumbers(page, pageCount).map((number, index) =>
            number === null ? (
              <span key={`gap-${index}`} className="w-5 text-center text-gray-400">…</span>
            ) : (
              <button
                key={number}
                type="button"
                aria-label={`Page ${number}`}
                aria-current={number === page ? "page" : undefined}
                onClick={() => goTo(number)}
                className={cn(BUTTON, number === page ? "bg-green-700 text-white" : "hover:bg-gray-200 dark:hover:bg-gray-800")}
              >
                {number}
              </button>
            )
          )}
          <button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => goTo(page + 1)} className={BUTTON}>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </nav>
  );
}
