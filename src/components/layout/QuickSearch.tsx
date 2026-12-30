"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Loader2, Search, X, type LucideIcon } from "lucide-react";
import { searchFamilies } from "@/app/actions/searchBeneficiary";
import { StatusBadge } from "@/components/beneficiary/FamilyDetails";
import Avatar from "@/components/ui/Avatar";
import IconButton from "@/components/ui/IconButton";
import Modal from "@/components/ui/Modal";
import { getNavGroups, type NavSession } from "@/constants/navigation";
import { useDebounce } from "@/hooks/useDebounce";
import type { FamilyRow } from "@/lib/familyList";
import { cn } from "@/lib/utils";

const OPEN_EVENT = "open-quick-search";
const MAX_FAMILIES = 6;

// Opens the search from any button
export const openQuickSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

type Result = { id: string; href: string; title: string; text?: string; icon?: LucideIcon; blocked?: boolean };

function SearchContent({ session, onClose }: { session: NavSession; onClose: () => void }) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [active, setActive] = useState(0);
  const [found, setFound] = useState<{ query: string; rows: FamilyRow[]; total: number } | null>(null);

  const text = typed.trim();
  const query = useDebounce(text, 300);

  useEffect(() => {
    if (query.length < 2) return;
    let outdated = false; // A slow answer must not replace a newer one
    searchFamilies(query).then(
      (result) => !outdated && setFound({ query, rows: result.success ? result.rows : [], total: result.success ? result.total : 0 }),
      () => !outdated && setFound({ query, rows: [], total: 0 })
    );
    return () => {
      outdated = true;
    };
  }, [query]);

  const screens: Result[] = getNavGroups(session)
    .flatMap((group) => group.items)
    .filter((item) => item.label.toLowerCase().includes(text.toLowerCase()))
    .map((item) => ({ id: item.href, href: item.href, title: item.label, icon: item.icon }));

  const isCurrent = found?.query === text;
  const families: Result[] = (isCurrent ? found.rows : []).slice(0, MAX_FAMILIES).map((family) => ({
    id: family._id,
    href: `/beneficiaries/${family._id}`,
    title: family.fullName,
    text: `${family.mobileNumber} · ${family.area || family.currentPincode}`,
    blocked: family.status === "BLACKLISTED",
  }));

  const isSearching = text.length >= 2 && !isCurrent;
  const results = [...families, ...screens];
  const current = Math.min(active, results.length - 1);

  const open = (result?: Result) => {
    if (!result) return;
    onClose();
    router.push(result.href);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && results.length > 0) {
      e.preventDefault();
      const next = (current + step + results.length) % results.length;
      setActive(next);
      document.getElementById(`quick-${next}`)?.scrollIntoView({ block: "nearest" });
    }
    // While the families are still loading, Enter would open the wrong thing
    if (e.key === "Enter" && !isSearching) {
      e.preventDefault();
      open(results[current]);
    }
  };

  const renderGroup = (title: string, items: Result[], offset: number) =>
    items.length > 0 && (
      <div role="group" aria-label={title} className="px-2 pt-3">
        <p className="px-3 pb-1 text-sm text-gray-500 dark:text-gray-400">{title}</p>
        {items.map((item, i) => {
          const index = offset + i;
          return (
            <div
              key={item.id}
              id={`quick-${index}`}
              role="option"
              aria-selected={index === current}
              onClick={() => open(item)}
              onPointerMove={() => setActive(index)}
              className={cn("min-h-13 px-3 py-1.5 flex items-center gap-3 rounded-2xl cursor-pointer", index === current && "bg-green-50 dark:bg-gray-800")}
            >
              {item.icon ? (
                <span className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                  <item.icon className="w-5 h-5" />
                </span>
              ) : (
                <Avatar name={item.title} blocked={item.blocked} />
              )}
              <span className="flex-1 min-w-0">
                <span className="block text-base font-medium truncate">{item.title}</span>
                {item.text && <span className="block text-sm text-gray-500 dark:text-gray-400 truncate">{item.text}</span>}
              </span>
              {item.blocked && <StatusBadge status="BLACKLISTED" />}
              {index === current && <CornerDownLeft className="hidden sm:block w-4 h-4 shrink-0 text-gray-400" />}
            </div>
          );
        })}
      </div>
    );

  return (
    <>
      <div className="flex items-center gap-3 pl-5 pr-2 py-2 border-b border-gray-200 dark:border-gray-800">
        {isSearching ? <Loader2 className="w-5 h-5 shrink-0 text-green-600 animate-spin" /> : <Search className="w-5 h-5 shrink-0 text-gray-400" />}
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls="quick-results"
          aria-activedescendant={results.length > 0 ? `quick-${current}` : undefined}
          aria-label="Search screens and families"
          autoComplete="off"
          enterKeyHint="go"
          placeholder="Family, number or screen"
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            setActive(0);
          }}
          onKeyDown={handleKey}
          className="flex-1 min-w-0 h-11 bg-transparent text-lg outline-none placeholder:text-gray-400"
        />
        <IconButton icon={X} label="Close search" onClick={onClose} className="border-transparent dark:border-transparent" />
      </div>
      <div id="quick-results" role="listbox" aria-label="Results" className="flex-1 overflow-y-auto pb-3">
        {renderGroup(isCurrent && found.total > MAX_FAMILIES ? `Families (first ${MAX_FAMILIES} of ${found.total})` : "Families", families, 0)}
        {renderGroup("Screens", screens, families.length)}
        {results.length === 0 && (
          <p className="px-5 pt-8 pb-5 text-center text-base text-gray-500 dark:text-gray-400">
            {isSearching ? "Searching..." : `Nothing found for "${text}".`}
          </p>
        )}
      </div>
    </>
  );
}

// Search box over any screen: Ctrl+K (or Cmd+K), or openQuickSearch()
export default function QuickSearch({ session }: { session: NavSession }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const open = () => setIsOpen(true);
    const handleKey = (e: KeyboardEvent) => {
      // Not on top of another box, which may hold a question or a half-filled form
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k" || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      open();
    };
    window.addEventListener(OPEN_EVENT, open);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, open);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <Modal open={isOpen} onClose={() => setIsOpen(false)} label="Quick search" layout="search">
      <SearchContent session={session} onClose={() => setIsOpen(false)} />
    </Modal>
  );
}
