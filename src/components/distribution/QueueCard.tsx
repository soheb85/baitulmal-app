/* eslint-disable @typescript-eslint/no-explicit-any */
import { ChevronRight, Clock, FileText, Loader2, PackageCheck } from "lucide-react";
import Button from "@/components/ui/Button";
import DetailRow from "@/components/ui/DetailRow";
import { formatAadhaar, formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

type QueueCardProps = {
  person: any;
  isNext: boolean; // First in the queue: shown large, over the whole width
  isOpening: boolean; // The profile is being opened
  onGive: () => void;
  onOpenProfile: () => void;
};

const isFromYesterday = (dateString: string) => {
  if (!dateString) return false;
  const tokenDate = new Date(dateString);
  const today = new Date();
  return tokenDate.getDate() !== today.getDate() || tokenDate.getMonth() !== today.getMonth();
};

// One waiting family with its token
export default function QueueCard({ person, isNext, isOpening, onGive, onOpenProfile }: QueueCardProps) {
  const today = person.todayStatus;
  return (
    <li
      className={cn(
        "surface flex flex-col animate-in fade-in",
        isNext ? "col-span-full overflow-hidden rounded-3xl lg:grid lg:grid-cols-[17rem_1fr]" : "p-4 sm:p-5"
      )}
    >
      {isNext && (
        <div className="hero px-6 py-5 lg:py-8 flex lg:flex-col items-center justify-between lg:justify-center gap-2 lg:text-center">
          <p className="text-lg text-green-100">Next token</p>
          <p className="text-7xl lg:text-8xl font-semibold leading-none tracking-tight text-gold">{today?.tokenNumber}</p>
        </div>
      )}

      <div className={cn("flex-1 min-w-0 flex flex-col", isNext && "p-5 lg:p-7")}>
        <div className="flex items-start gap-4">
          {!isNext && (
            <div className="min-w-16 px-3 py-1.5 rounded-xl text-center bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white">
              <p className="text-sm text-gray-500 dark:text-gray-400">Token</p>
              <p className="text-3xl font-semibold leading-tight">{today?.tokenNumber}</p>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className={cn("font-semibold leading-snug text-gray-900 dark:text-white break-words line-clamp-2", isNext ? "text-2xl lg:text-3xl tracking-tight" : "text-lg")}>
              {person.fullName}
            </h2>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400 break-words line-clamp-2">{person.currentAddress}</p>
          </div>
        </div>

        {isFromYesterday(today?.date) && (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-orange-700 dark:text-orange-400">
            <Clock className="w-4 h-4 shrink-0" /> Waiting Since Yesterday
          </p>
        )}
        {today?.tempNote && (
          <p className="mt-3 flex items-start gap-2 px-3 py-2 rounded-xl text-base font-semibold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200">
            <FileText className="w-5 h-5 mt-0.5 shrink-0" />
            <span className="min-w-0 break-words">{today.tempNote}</span>
          </p>
        )}

        <dl className={cn("my-4 divide-y divide-gray-100 dark:divide-gray-800", isNext && "lg:grid lg:grid-cols-2 lg:gap-x-10 lg:divide-y-0 lg:[&>div]:py-1.5!")}>
          <DetailRow label="Aadhaar">{formatAadhaar(person.aadharNumber)}</DetailRow>
          <DetailRow label="Mobile">{person.mobileNumber}</DetailRow>
          <DetailRow label="Work">{person.isEarning ? person.occupation : "No income"}</DetailRow>
          <DetailRow label="Family income">{formatRupees(person.totalFamilyIncome)} / month</DetailRow>
        </dl>

        <div className={cn("mt-auto", isNext && "lg:flex lg:items-center lg:gap-3")}>
          <Button
            variant={isNext ? "primary" : "secondary"}
            icon={PackageCheck}
            className={cn("min-h-14 text-lg", isNext && "lg:w-auto lg:px-10")}
            onClick={onGive}
          >
            Mark Given
          </Button>
          <button
            onClick={onOpenProfile}
            disabled={isOpening}
            className={cn(
              "w-full min-h-11 mt-1 flex items-center justify-center gap-1 text-base font-medium text-gray-600 dark:text-gray-300 disabled:opacity-50",
              isNext ? "lg:w-auto lg:mt-0 lg:px-4" : "-mb-2"
            )}
          >
            {isOpening ? (
              <>
                Opening Profile <Loader2 className="w-4 h-4 animate-spin" />
              </>
            ) : (
              <>
                View Full Profile <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </li>
  );
}
