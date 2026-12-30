/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { ChevronRight, SearchX, UserSearch } from "lucide-react";
import { searchForOverride } from "@/app/actions/admin/overrideAction";
import SearchBox from "@/components/admin/SearchBox";
import { StatusBadge } from "@/components/beneficiary/FamilyDetails";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import { formatAadhaar } from "@/lib/format";

const MAX_RESULTS = 10; // The limit in searchForOverride

function Identity({ family }: { family: any }) {
  return (
    <span className="block flex-1 min-w-0">
      <span className="block text-lg font-semibold text-gray-900 dark:text-white break-words">{family.fullName}</span>
      <span className="block text-sm text-gray-500 dark:text-gray-400 tabular-nums">
        Mobile {family.mobileNumber} · Aadhaar {formatAadhaar(family.aadharNumber)}
      </span>
    </span>
  );
}

// Step 1 of the tools that work on one family: search, then choose the right one
export default function FamilyPicker({ family, onPick }: { family: any; onPick: (family: any) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  if (family) {
    return (
      <Card className="flex flex-wrap items-center gap-4">
        <Identity family={family} />
        <StatusBadge status={family.status || "ACTIVE"} />
        <Button variant="secondary" className="w-auto min-h-11 rounded-xl" onClick={() => onPick(null)}>Change family</Button>
      </Card>
    );
  }

  const handleSearch = async () => {
    setLoading(true);
    try {
      setResults(await searchForOverride(query));
    } catch {
      showMessage("The search failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <SearchBox label="Name, mobile or Aadhaar number" value={query} onChange={setQuery} onSearch={handleSearch} loading={loading} />
      {!results && <EmptyState icon={UserSearch} title="Find the family">Search first, then choose the family to change.</EmptyState>}
      {results?.length === 0 && <EmptyState icon={SearchX} title="No family found">Check the spelling or the number.</EmptyState>}
      {results && results.length > 0 && (
        <>
          <ul className="space-y-2">
            {results.map((item) => (
              <li key={item._id}>
                <button
                  type="button"
                  onClick={() => onPick(item)}
                  className="w-full p-4 flex items-center gap-3 text-left bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl hover:border-green-600 transition"
                >
                  <Identity family={item} />
                  <StatusBadge status={item.status || "ACTIVE"} />
                  <ChevronRight className="w-5 h-5 shrink-0 text-gray-400" />
                </button>
              </li>
            ))}
          </ul>
          {results.length === MAX_RESULTS && (
            <p className="text-base text-gray-500 dark:text-gray-400">Only the first {MAX_RESULTS} are shown. Type more to narrow it down.</p>
          )}
        </>
      )}
    </div>
  );
}
