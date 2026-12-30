// Shared by the server actions and the Pagination component

export const getPageCount = (total: number, pageSize: number) => Math.max(1, Math.ceil(total / pageSize));

// Values come from the browser, so keep them whole numbers in a sensible range
export function readPaging(page: unknown, pageSize: unknown, maxSize = 100) {
  const toWhole = (value: unknown, fallback: number) => {
    const number = Math.floor(Number(value));
    return Number.isFinite(number) && number >= 1 ? number : fallback;
  };
  return { page: toWhole(page, 1), pageSize: Math.min(toWhole(pageSize, 10), maxSize) };
}

// First, last, and the pages around the current one. null marks a gap.
export function getPageNumbers(page: number, pageCount: number): (number | null)[] {
  const wanted = [1, page - 1, page, page + 1, pageCount];
  const shown = [...new Set(wanted)].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [null, n] : [n]));
}
