import { Loader2, QrCode, Search } from "lucide-react";

type FamilySearchProps = {
  query: string;
  onQueryChange: (query: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onScanClick: () => void;
  loading: boolean;
};

// Finds one family by mobile, Aadhaar or QR card
export default function FamilySearch({ query, onQueryChange, onSubmit, onScanClick, loading }: FamilySearchProps) {
  return (
    <div className="flex gap-2">
      <form onSubmit={onSubmit} className="relative flex-1 min-w-0">
        <input
          type="text"
          autoComplete="off"
          enterKeyHint="search"
          aria-label="Mobile or Aadhaar number"
          placeholder="Mobile or Aadhaar"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="w-full h-13 pl-4 pr-14 rounded-2xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-lg font-medium text-gray-900 dark:text-white placeholder:text-gray-400 placeholder:font-normal outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/15"
        />
        <button
          type="submit"
          aria-label="Search"
          disabled={loading}
          className="absolute right-1 top-1 w-11 h-11 flex items-center justify-center rounded-xl bg-green-700 text-white disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
        </button>
      </form>
      <button
        type="button"
        aria-label="Scan QR code"
        onClick={onScanClick}
        className="w-13 h-13 shrink-0 flex items-center justify-center rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 active:scale-95 transition"
      >
        <QrCode className="w-6 h-6" />
      </button>
    </div>
  );
}
