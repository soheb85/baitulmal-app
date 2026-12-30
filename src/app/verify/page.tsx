/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, ScanLine, SearchX } from "lucide-react";
import { getSession } from "@/app/actions/authActions";
import { searchBeneficiary } from "@/app/actions/searchBeneficiary";
import DecisionPanel from "@/components/beneficiary/DecisionPanel";
import FamilyProfile from "@/components/beneficiary/FamilyProfile";
import FamilySearch from "@/components/beneficiary/FamilySearch";
import EmptyState from "@/components/ui/EmptyState";
import ListSkeleton from "@/components/ui/ListSkeleton";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import QrScanner from "@/components/ui/QrScanner";
import { useBackNavigation } from "@/hooks/useBackNavigation";

function VerifyContent() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [canDecide, setCanDecide] = useState<boolean | null>(null); // null until the session is known

  useEffect(() => {
    getSession().then((session) => setCanDecide(session?.role === "ADMIN" || session?.role === "SUPER_ADMIN"));
  }, []);

  const performSearch = async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setError("");
    setFamily(null);
    setQuery(value);

    const result = await searchBeneficiary(value);
    if (result.success) setFamily(result.data);
    else setError(result.message || "Beneficiary not found.");
    setIsScanning(false);
    setLoading(false);
  };

  useEffect(() => {
    const autoSearch = searchParams.get("search");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the search starts from the address
    if (autoSearch) performSearch(autoSearch);
  }, [searchParams]);

  const reload = async () => {
    const result = await searchBeneficiary(family._id);
    if (result.success) setFamily(result.data);
  };

  if (isNavigating) return <NavigationLoader message="Returning..." />;

  return (
    <div className="w-full">
      <PageHeader title="Verification Desk" subtitle={canDecide ? "Approve or block a family" : "Look up a family"} onBack={() => handleBack()} />

      <PageBody className="max-w-5xl">
        <FamilySearch
          query={query}
          onQueryChange={setQuery}
          onSubmit={(e) => {
            e.preventDefault();
            performSearch(query);
          }}
          onScanClick={() => setIsScanning(true)}
          loading={loading}
        />

        {loading && <ListSkeleton rows={3} />}
        {!loading && error && <EmptyState icon={SearchX} title="Not found">{error}</EmptyState>}
        {!loading && !error && !family && (
          <EmptyState icon={ScanLine} title="Find the family">
            Search by mobile or Aadhaar number, or scan the family&apos;s ration card.
          </EmptyState>
        )}
        {!loading && family && (
          <FamilyProfile key={family._id} family={family}>
            {canDecide && <DecisionPanel family={family} onDone={reload} />}
            {canDecide === false && (
              <p className="flex items-center gap-2 text-base text-gray-500 dark:text-gray-400">
                <Eye className="w-5 h-5 shrink-0" /> Only an admin can approve or block a family.
              </p>
            )}
          </FamilyProfile>
        )}
      </PageBody>

      {isScanning && <QrScanner onScan={performSearch} onClose={() => setIsScanning(false)} />}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<NavigationLoader message="Loading Search..." />}>
      <VerifyContent />
    </Suspense>
  );
}
