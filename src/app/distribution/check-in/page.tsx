/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, RefreshCw, ScanLine, ShieldAlert, ShieldCheck } from "lucide-react";
import { getSession } from "@/app/actions/authActions";
import { getAppStatus } from "@/app/actions/settingsActions";
import { searchBeneficiary } from "@/app/actions/searchBeneficiary";
import { checkInBeneficiary, renewVerificationCycle } from "@/app/actions/distributionActions";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { getRationYear, needsReverification } from "@/lib/cycle";
import ExtraYearButton from "@/components/ExtraYearButton";
import FamilySearch from "@/components/beneficiary/FamilySearch";
import {
  CycleCard,
  DecisionNotice,
  HousingCard,
  IdentityCard,
  IncomeCard,
  MembersCard,
  NeedsCard,
  RemarksNotice,
  StatusBadge,
} from "@/components/beneficiary/FamilyDetails";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ListSkeleton from "@/components/ui/ListSkeleton";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageHeader from "@/components/ui/PageHeader";
import QrScanner from "@/components/ui/QrScanner";

type CheckInState = "BLACKLISTED" | "COLLECTED" | "QUEUED" | "EXPIRED" | "READY";

// The first match wins, so the order matters
function getCheckInState(family: any): CheckInState {
  if (family.status === "BLACKLISTED") return "BLACKLISTED";
  if (family.distributedYears?.includes(getRationYear())) return "COLLECTED";
  if (family.todayStatus?.status === "CHECKED_IN") return "QUEUED";
  if (needsReverification(family)) return "EXPIRED";
  return "READY";
}

function CheckInContent() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [isScanning, setIsScanning] = useState(false); 
  const [tempNote, setTempNote] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [queueOpen, setQueueOpen] = useState(true);

  useEffect(() => {
    getSession().then((session) => setIsSuperAdmin(session?.role === "SUPER_ADMIN"));
    getAppStatus().then((status) => setQueueOpen(status.queueOpen));
  }, []);
  
  const { isNavigating, handleBack } = useBackNavigation("/");
  const searchParams = useSearchParams();

  const performSearch = async (searchValue: string) => {
    setLoading(true);
    setData(null);
    setTempNote(""); // The note belongs to one family only
    setQuery(searchValue);

    const res = await searchBeneficiary(searchValue);
    if (res.success) {
      setData(res.data);
      setIsScanning(false);
    } else {
      showMessage(res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    const autoSearchQuery = searchParams.get("search");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the search starts from the address
    if (autoSearchQuery) performSearch(autoSearchQuery);
  }, [searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    performSearch(query);
  };

  const handleCheckIn = async () => {
    if (!data?._id) return;
    setProcessing(true);

    const res = await checkInBeneficiary(data._id, tempNote);

    if (res.success) {
      const updatedRes = await searchBeneficiary(data.mobileNumber || data.aadharNumber);
      if (updatedRes.success) {
        setData(updatedRes.data);
        window.scrollTo({ top: 0 }); // The token number is shown at the top
      }
    } else {
      showMessage(res.message);
    }

    setProcessing(false);
  };

  const handleRenew = async () => {
    if (!(await askConfirm("Confirm re-verification for 3 years?"))) return;
    setProcessing(true);
    const res = await renewVerificationCycle(data._id);
    if (res.success) {
      const updated = await searchBeneficiary(query);
      if (updated.success) setData(updated.data);
    } else {
      showMessage(res.message);
    }
    setProcessing(false);
  };

  if (isNavigating) return <NavigationLoader message="Returning..." />;

  const checkInState = data && getCheckInState(data);

  return (
    <div className="w-full">
      <PageHeader title="Check-In" subtitle="Station 1: Verification" onBack={() => handleBack("/")} />

      {/* Phone: one column, with the token button stuck to the bottom.
          Computer: the search, result and button on the left, the record on the right. */}
      <main className="mx-auto max-w-7xl p-5 lg:px-8 flex flex-col gap-4 lg:grid lg:grid-cols-[24rem_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-8">
        <div className="space-y-4 min-w-0">
          <FamilySearch
            query={query}
            onQueryChange={setQuery}
            onSubmit={handleSearchSubmit}
            onScanClick={() => setIsScanning(true)}
            loading={loading}
          />

          {data && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3">
                <Avatar name={data.fullName} size="lg" blocked={data.status === "BLACKLISTED"} />
                <h2 className="flex-1 min-w-0 text-2xl font-semibold leading-tight text-gray-900 dark:text-white break-words">
                  {data.fullName}
                </h2>
                <StatusBadge status={data.status} />
              </div>

              {checkInState === "BLACKLISTED" && (
                <Notice tone="danger" icon={ShieldAlert} title="Distribution Blocked">
                  {data.rejectionReason}
                </Notice>
              )}
              {checkInState === "COLLECTED" && (
                <Notice tone="success" icon={CheckCircle2} title={`Ration Collected for Ramzan ${getRationYear()}`} />
              )}
              {checkInState === "QUEUED" && (
                <div className="hero ticket-in relative rounded-3xl text-center">
                  <div className="px-5 pt-6 pb-5">
                    <p className="flex items-center justify-center gap-2 text-base text-green-100">
                      <Clock className="w-5 h-5" /> Already in Queue
                    </p>
                    <p className="mt-2 text-8xl font-semibold leading-none tracking-tight text-gold">
                      <span className="sr-only">Token </span>#{data.todayStatus.tokenNumber}
                    </p>
                  </div>
                  {/* The tear line of a paper ticket, with a notch at each side */}
                  <div className="relative mx-6 border-t-2 border-dashed border-white/25 dark:border-white/25 before:absolute before:-left-9 before:-top-3 before:w-6 before:h-6 before:rounded-full before:bg-gray-50 dark:before:bg-gray-950 after:absolute after:-right-9 after:-top-3 after:w-6 after:h-6 after:rounded-full after:bg-gray-50 dark:after:bg-gray-950" />
                  <p className="px-5 py-4 text-lg font-medium">Send the family to Station 2</p>
                </div>
              )}
              {checkInState === "EXPIRED" && (
                <div className="space-y-3">
                  <Notice tone="warning" icon={AlertTriangle} title="Cycle Completed">
                    Re-verify this family before giving ration.
                  </Notice>
                  <Button icon={RefreshCw} loading={processing} onClick={handleRenew}>
                    Re-verify & Renew (3 Years)
                  </Button>
                  {isSuperAdmin && !data.verificationCycle?.extraYear && (
                    <ExtraYearButton
                      id={data._id}
                      onDone={async () => {
                        const updated = await searchBeneficiary(data._id);
                        if (updated.success) setData(updated.data);
                      }}
                    />
                  )}
                </div>
              )}
              {checkInState === "READY" && !queueOpen && (
                <Notice tone="warning" icon={AlertTriangle} title="Check-in is closed">
                  No tokens are given at the moment.
                </Notice>
              )}
              {checkInState === "READY" && queueOpen && (
                <Notice tone="success" icon={ShieldCheck} title="Ready for a token">
                  Compare the details with the family&apos;s cards first.
                </Notice>
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          {data ? (
            <div className="xl:columns-2 gap-4 [&>*]:mb-4 [&>*]:break-inside-avoid animate-in fade-in">
              <IdentityCard family={data} />
              <CycleCard family={data} />
              <DecisionNotice family={data} />
              <RemarksNotice family={data} />
              <HousingCard family={data} />
              <IncomeCard family={data} />
              <NeedsCard family={data} />
              <MembersCard family={data} />
            </div>
          ) : loading ? (
            <ListSkeleton rows={4} />
          ) : (
            <EmptyState icon={ScanLine} title="Find the family">
              Search by mobile or Aadhaar number, or scan the family&apos;s ration card.
            </EmptyState>
          )}
        </div>

        {checkInState === "READY" && queueOpen && (
          <div className="max-lg:sticky max-lg:bottom-(--bottom-nav) z-10 max-lg:-mx-5 max-lg:px-5 max-lg:py-3 space-y-3 max-lg:bg-gray-50/85 max-lg:dark:bg-gray-950/85 max-lg:backdrop-blur-lg max-lg:border-t border-gray-200 dark:border-gray-800">
            <input
              type="text"
              aria-label="Excel row or note, optional"
              placeholder="Excel row / note (optional)"
              value={tempNote}
              onChange={(e) => setTempNote(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-base text-gray-900 dark:text-white placeholder:text-gray-400 outline-none focus:border-green-600"
            />
            <Button icon={ShieldCheck} loading={processing} onClick={handleCheckIn}>
              Verify & Generate Token
            </Button>
          </div>
        )}
      </main>

      {isScanning && <QrScanner onScan={performSearch} onClose={() => setIsScanning(false)} />}
    </div>
  );
}

export default function CheckInPage() {
  return (
    <Suspense fallback={<NavigationLoader message="Loading Check-In Station..." />}>
      <CheckInContent />
    </Suspense>
  );
}