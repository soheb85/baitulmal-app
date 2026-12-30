import { Loader2, Search } from "lucide-react";

type SearchBoxProps = { label: string; value: string; onChange: (value: string) => void; onSearch: () => void; loading: boolean };

export default function SearchBox({ label, value, onChange, onSearch, loading }: SearchBoxProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSearch();
      }}
      className="relative"
    >
      <input
        type="text"
        autoComplete="off"
        enterKeyHint="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-13 pl-4 pr-14 rounded-2xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-base font-medium text-gray-900 dark:text-white placeholder:text-gray-400 placeholder:font-normal outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/15"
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
  );
}
