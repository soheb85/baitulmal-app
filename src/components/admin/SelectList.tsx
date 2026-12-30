"use client";

import { useMemo, useState } from "react";
import Pagination from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";

export type SelectRow = { id: string; title: string; text?: string; badge?: React.ReactNode };

type SelectListProps = { rows: SelectRow[]; selected: string[]; onChange: (ids: string[]) => void };

const PAGE_SIZE = 20;
const CHECKBOX = "w-5 h-5 shrink-0 accent-green-700";

// Found records with a tick box each. "Select all" covers every page.
export default function SelectList({ rows, selected, onChange }: SelectListProps) {
  const [page, setPage] = useState(1);
  const ticked = useMemo(() => new Set(selected), [selected]);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / PAGE_SIZE))); // Rows may have been deleted
  const toggle = (id: string) => onChange(ticked.has(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div className="space-y-3">
      <label className="min-h-13 px-4 flex items-center gap-3 rounded-2xl bg-gray-200/70 dark:bg-gray-800 text-base font-medium text-gray-900 dark:text-white cursor-pointer">
        <input
          type="checkbox"
          className={CHECKBOX}
          checked={rows.length > 0 && ticked.size === rows.length}
          onChange={(e) => onChange(e.target.checked ? rows.map((row) => row.id) : [])}
        />
        <span className="flex-1">Select all {rows.length}</span>
        <span className="tabular-nums">{ticked.size} selected</span>
      </label>
      <ul className="space-y-2">
        {rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((row) => (
          <li key={row.id}>
            <label
              className={cn(
                "min-h-16 px-4 py-3 flex items-center gap-3 rounded-2xl border bg-white dark:bg-gray-900 cursor-pointer",
                ticked.has(row.id) ? "border-green-600" : "border-gray-200 dark:border-gray-800"
              )}
            >
              <input type="checkbox" className={CHECKBOX} checked={ticked.has(row.id)} onChange={() => toggle(row.id)} />
              <span className="flex-1 min-w-0">
                <span className="block text-base font-semibold text-gray-900 dark:text-white break-words">{row.title}</span>
                {row.text && <span className="block text-sm text-gray-500 dark:text-gray-400 break-words">{row.text}</span>}
              </span>
              {row.badge}
            </label>
          </li>
        ))}
      </ul>
      <Pagination page={currentPage} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} keepScroll />
    </div>
  );
}
