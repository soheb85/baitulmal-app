import { ChevronRight, Phone } from "lucide-react";
import { StatusBadge } from "@/components/beneficiary/FamilyDetails";
import RationDots from "@/components/beneficiary/RationDots";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import CopyButton from "@/components/ui/CopyButton";
import { getRationLimit, getRationYear, needsReverification } from "@/lib/cycle";
import type { FamilyRow } from "@/lib/familyList";
import { formatAadhaar, formatRupees } from "@/lib/format";
import { hasLiveToken } from "@/lib/queue";
import { cn } from "@/lib/utils";

type FamilyListProps = {
  families: FamilyRow[];
  onOpen: (family: FamilyRow) => void;
  showIncome?: boolean;
  busy?: boolean; // The next page is loading: keep the old rows, faded
};

// A page of families: cards on a phone, one line each on a computer
export default function FamilyList({ families, onOpen, showIncome, busy }: FamilyListProps) {
  const year = getRationYear();
  return (
    <ul
      aria-busy={busy}
      className={cn(
        "space-y-3 lg:space-y-0 lg:surface lg:divide-y divide-gray-100 dark:divide-gray-800 lg:overflow-hidden transition-opacity",
        busy && "opacity-50"
      )}
    >
      {families.map((family) => {
        const taken = family.distributedYears?.length || 0;
        return (
          <li
            key={family._id}
            className="max-lg:surface relative p-4 lg:px-5 lg:py-2.5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 lg:grid lg:grid-cols-[minmax(0,1.6fr)_11.5rem_8.5rem_minmax(0,1.2fr)_1.25rem] lg:items-center lg:gap-5"
          >
            <div className="min-w-0 pr-6 lg:pr-0 flex items-center gap-3">
              <Avatar name={family.fullName} blocked={family.status === "BLACKLISTED"} />
              <div className="min-w-0">
                {/* The button's invisible "after" layer covers the row, so all of it can be tapped */}
                <button
                  type="button"
                  onClick={() => onOpen(family)}
                  className="max-w-full text-left text-lg lg:text-base font-semibold leading-snug text-gray-900 dark:text-white break-words after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-green-600"
                >
                  {family.fullName}
                </button>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {family.area || family.currentPincode}
                  {showIncome && `, income ${formatRupees(family.totalFamilyIncome)}`}
                </p>
              </div>
            </div>

            {/* "relative" lifts these above the invisible layer */}
            <div className="mt-1 lg:mt-0 flex flex-wrap items-center gap-x-6 lg:contents text-base text-gray-700 dark:text-gray-300">
              <div className="relative w-fit">
                <CopyButton value={family.aadharNumber} label="Copy Aadhaar number">
                  {formatAadhaar(family.aadharNumber)}
                </CopyButton>
              </div>
              <a href={`tel:${family.mobileNumber}`} className="relative w-fit min-h-11 inline-flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-gray-400" /> {family.mobileNumber}
              </a>
            </div>

            <div className="mt-2 lg:mt-0 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {family.status !== "ACTIVE" && <StatusBadge status={family.status} />}
              {hasLiveToken(family.todayStatus) && <Badge tone="purple">Token #{family.todayStatus?.tokenNumber}</Badge>}
              {family.distributedYears?.includes(year) && <Badge tone="green">Collected {year}</Badge>}
              <RationDots taken={taken} limit={getRationLimit(family)} />
              {needsReverification(family) && <Badge tone="amber">Re-verification due</Badge>}
              {family.isException && <Badge tone="blue">Exception</Badge>}
            </div>
            <ChevronRight className="absolute right-4 top-5 lg:static w-5 h-5 text-gray-400" />
          </li>
        );
      })}
    </ul>
  );
}
