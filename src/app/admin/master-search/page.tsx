/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Search, SearchX, UserPlus } from "lucide-react";
import { searchBeneficiary, searchFamilies } from "@/app/actions/searchBeneficiary";
import DecisionPanel from "@/components/beneficiary/DecisionPanel";
import FamilyList from "@/components/beneficiary/FamilyList";
import FamilyProfile from "@/components/beneficiary/FamilyProfile";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import ListSkeleton from "@/components/ui/ListSkeleton";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import TextField from "@/components/ui/TextField";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { useDebounce } from "@/hooks/useDebounce";
import { useSavedState } from "@/hooks/useSavedState";

type Matches = Extract<Awaited<ReturnType<typeof searchFamilies>>, { success: true }>;

export default function MasterSearchPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const { state, update, ready } = useSavedState("masterSearchState", { query: "", page: 1, openId: "" });
  const [matches, setMatches] = useState<Matches | null>(null);
  const [family, setFamily] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const query = useDebounce(state.query.trim(), 500);
  const { page, openId } = state;

  useEffect(() => {
    if (!ready || query.length < 2) return;
    let outdated = false; // A slow answer must not replace a newer search
    const search = async () => {
      setLoading(true);
      const result = await searchFamilies(query, page);
      if (outdated) return;
      if (result.success) {
        setMatches(result);
        if (result.total === 1) update({ openId: result.rows[0]._id }); // Only one: open it
      } else {
        showMessage(result.message);
      }
      setLoading(false);
    };
    search();
    return () => {
      outdated = true;
    };
  }, [ready, query, page, update]);

  useEffect(() => {
    if (!openId) return;
    let outdated = false;
    const open = async () => {
      const result = await searchBeneficiary(openId);
      if (outdated) return;
      if (result.success) setFamily(result.data);
      else {
        showMessage(result.message);
        update({ openId: "" });
      }
    };
    open();
    return () => {
      outdated = true;
    };
  }, [openId, update]);

  const reload = async () => {
    const result = await searchBeneficiary(openId);
    if (result.success) setFamily(result.data);
  };

  if (isNavigating) return <NavigationLoader message="Just a moment..." />;

  const typed = state.query.trim();
  const hasSearch = typed.length >= 2;
  const isWaiting = hasSearch && (loading || typed !== query || !matches);
  const openFamily = family?._id === openId ? family : null;

  return (
    <div className="w-full">
      <PageHeader title="Master Search" subtitle="Find a family by anything you know" onBack={() => handleBack()} />

      <PageBody className="max-w-6xl">
        <TextField
          label="Name, Aadhaar, mobile or notes"
          icon={Search}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Type at least 2 letters or digits"
          value={state.query}
          onChange={(e) => update({ query: e.target.value, page: 1, openId: "" })}
        />

        {openId ? (
          <>
            {(!matches || matches.total > 1) && (
              <Button variant="secondary" icon={ArrowLeft} className="w-auto min-h-11 px-4 rounded-xl" onClick={() => update({ openId: "" })}>
                Back to results
              </Button>
            )}
            {openFamily ? (
              <FamilyProfile key={openId} family={openFamily}>
                <div className="flex flex-col lg:flex-row gap-3">
                  <div className="flex-1">
                    <DecisionPanel family={openFamily} onDone={reload} allowRepeat />
                  </div>
                  <Button
                    variant="secondary"
                    icon={Pencil}
                    className="lg:w-auto"
                    onClick={() => handleBack(`/beneficiaries/${openId}?edit=true&returnTo=/admin/master-search`)}
                  >
                    Edit details
                  </Button>
                </div>
              </FamilyProfile>
            ) : (
              <ListSkeleton rows={3} />
            )}
          </>
        ) : !hasSearch ? (
          <EmptyState icon={Search} title="Search all families">
            Part of a name or number is enough. Notes are searched too.
          </EmptyState>
        ) : isWaiting && !matches ? (
          <ListSkeleton />
        ) : matches && matches.total > 0 ? (
          <>
            <p role="status" className="text-base text-gray-600 dark:text-gray-400">
              {matches.total} {matches.total === 1 ? "family" : "families"} found
            </p>
            <FamilyList families={matches.rows} busy={isWaiting} onOpen={(row) => update({ openId: row._id })} />
            <Pagination page={matches.page} pageSize={matches.pageSize} total={matches.total} onPageChange={(value) => update({ page: value })} />
          </>
        ) : isWaiting ? (
          <ListSkeleton />
        ) : (
          <EmptyState icon={SearchX} title="No Record Found">
            <p>Nothing matches &quot;{typed}&quot;. Check the spelling, or register a new family.</p>
            <Button icon={UserPlus} className="mt-5" onClick={() => handleBack(`/register?auto=${encodeURIComponent(typed)}`)}>
              Click to register
            </Button>
          </EmptyState>
        )}
      </PageBody>
    </div>
  );
}
