/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { ChevronRight, Clock, FileText, Loader2, PackageCheck, RefreshCw, Search, Users } from "lucide-react";
import { getLiveQueue, markDistributed } from "@/app/actions/distributionActions";
import { getStock } from "@/app/actions/inventoryActions";
import Button from "@/components/ui/Button";
import DetailRow from "@/components/ui/DetailRow";
import EmptyState from "@/components/ui/EmptyState";
import { showMessage } from "@/components/ui/Feedback";
import IconButton from "@/components/ui/IconButton";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Modal from "@/components/ui/Modal";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import TextField from "@/components/ui/TextField";
import { formatAadhaar, formatRupees } from "@/lib/format";
import { getPageCount } from "@/lib/pagination";

const PAGE_SIZE = 24;

export default function LiveQueuePage() {
  const [queue, setQueue] = useState<any[]>([]);
  const [distributedCount, setDistributedCount] = useState(0); 
  
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  
  // State to track which specific profile button was clicked
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);

  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [stock, setStock] = useState<number | null>(null);

  const router = useRouter();

  const handleBack = () => {
    setIsNavigating(true);
    router.push("/");
  };

  // Function to handle viewing profile with a loading state
  const handleViewProfile = (personId: string) => {
    setViewingProfileId(personId);
    router.push(`/beneficiaries/${personId}?returnTo=/distribution/live-queue`);
  };

  const fetchQueue = useCallback(async (bg = false) => {
    if (!bg) setLoading(true);

    const data = await getLiveQueue();
    
    if (data && data.queue) {
        setQueue(data.queue);
        setDistributedCount(data.distributedToday);
    } else {
        setQueue(data as any); 
    }

    if (!bg) setLoading(false);
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadQueue = async () => {
      if (!mounted) return;
      await fetchQueue(false);
    };

    loadQueue();
    getStock().then((count) => mounted && setStock(count));

    const interval = setInterval(() => {
      if (mounted) fetchQueue(true);
    }, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [fetchQueue]);

  const isFromYesterday = (dateString: string) => {
    if (!dateString) return false;
    const tokenDate = new Date(dateString);
    const today = new Date();
    return tokenDate.getDate() !== today.getDate() || tokenDate.getMonth() !== today.getMonth();
  };

  const handleDistribute = (person: any) => {
    setSelectedPerson(person);
    setShowConfirm(true);
  };

  const confirmDistribution = async () => {
    if (!selectedPerson) return;

    setProcessing(true);

    const res = await markDistributed(selectedPerson._id);

    if (res.success) {
      setShowConfirm(false);
      showMessage(`Token #${selectedPerson.todayStatus?.tokenNumber} completed: ${selectedPerson.fullName}`, "success");

      setQueue((prev) => prev.filter((p) => p._id !== selectedPerson._id));
      setDistributedCount((prev) => prev + 1);
      getStock().then(setStock);
    } else {
      setShowConfirm(false);
      fetchQueue(true); // Another phone may have served them already
      showMessage(res.message);
    }

    setProcessing(false);
  };

  if (isNavigating) return <NavigationLoader message="Returning to Dashboard..." />;

  const search = query.trim().toLowerCase();
  const visible = queue.filter(
    (person) =>
      !search ||
      String(person.todayStatus?.tokenNumber) === search.replace("#", "") ||
      person.fullName.toLowerCase().includes(search) ||
      (search.length >= 4 && person.mobileNumber?.includes(search))
  );
  // Families leave the queue all the time, so the chosen page may no longer exist
  const currentPage = Math.min(page, getPageCount(visible.length, PAGE_SIZE));
  const shown = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="w-full">
      <PageHeader title="Ration Queue" subtitle="Station 2: Distribution" onBack={handleBack}>
        <IconButton
          icon={RefreshCw}
          label="Refresh queue"
          onClick={() => fetchQueue(false)}
          className={loading ? "[&>svg]:animate-spin" : ""}
        />
      </PageHeader>

      <PageBody>
        <dl className="grid grid-cols-3 rounded-2xl bg-green-900 text-white text-center divide-x divide-white/15 star-pattern">
          {[
            { label: "In Queue", value: queue.length },
            { label: "Distributed", value: distributedCount },
            { label: "Kits in stock", value: stock ?? "..." },
          ].map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse px-2 py-5 border-white/15 dark:border-white/15">
              <dt className="mt-1.5 text-sm sm:text-base text-green-100">{figure.label}</dt>
              <dd className="text-4xl font-bold leading-none tabular-nums">{figure.value}</dd>
            </div>
          ))}
        </dl>

        {queue.length > 0 && (
          <TextField
            label="Find a family in the queue"
            icon={Search}
            placeholder="Token number, name or mobile"
            enterKeyHint="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        )}

        {queue.length === 0 && loading && <ListSkeleton rows={3} />}
        {queue.length === 0 && !loading && (
          <EmptyState icon={Users} title="Queue is empty">
            Families appear here as soon as Station 1 gives them a token.
          </EmptyState>
        )}
        {queue.length > 0 && visible.length === 0 && (
          <EmptyState icon={Search} title="Not in the queue">
            No waiting family matches &quot;{query}&quot;.
          </EmptyState>
        )}

        <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {shown.map((person) => {
            const isNext = person._id === queue[0]?._id;
            return (
              <li
                key={person._id}
                className={`flex flex-col p-4 bg-white dark:bg-gray-900 border rounded-2xl animate-in fade-in ${
                  isNext ? "border-green-600 dark:border-green-600 ring-2 ring-green-600/20" : "border-gray-200 dark:border-gray-800"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`min-w-20 px-3 py-2 rounded-xl text-center ${
                      isNext ? "bg-green-700 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                    }`}
                  >
                    <p className="text-sm">{isNext ? "Next" : "Token"}</p>
                    <p className="text-4xl font-bold leading-tight tabular-nums">{person.todayStatus?.tokenNumber}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold leading-snug text-gray-900 dark:text-white break-words line-clamp-2">
                      {person.fullName}
                    </h2>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400 break-words line-clamp-2">
                      {person.currentAddress}
                    </p>
                  </div>
                </div>

                {isFromYesterday(person.todayStatus.date) && (
                  <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-orange-700 dark:text-orange-400">
                    <Clock className="w-4 h-4 shrink-0" /> Waiting Since Yesterday
                  </p>
                )}
                {person.todayStatus?.tempNote && (
                  <p className="mt-3 flex items-start gap-2 px-3 py-2 rounded-xl text-base font-semibold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200">
                    <FileText className="w-5 h-5 mt-0.5 shrink-0" />
                    <span className="min-w-0 break-words">{person.todayStatus.tempNote}</span>
                  </p>
                )}

                <dl className="my-4 divide-y divide-gray-100 dark:divide-gray-800">
                  <DetailRow label="Aadhaar">{formatAadhaar(person.aadharNumber)}</DetailRow>
                  <DetailRow label="Mobile">{person.mobileNumber}</DetailRow>
                  <DetailRow label="Work">{person.isEarning ? person.occupation : "No income"}</DetailRow>
                  <DetailRow label="Family income">{formatRupees(person.totalFamilyIncome)} / month</DetailRow>
                </dl>

                <Button icon={PackageCheck} className="mt-auto min-h-14 text-lg" onClick={() => handleDistribute(person)}>
                  Mark Given
                </Button>
                <button
                  onClick={() => handleViewProfile(person._id)}
                  disabled={viewingProfileId === person._id}
                  className="w-full min-h-11 mt-1 -mb-2 flex items-center justify-center gap-1 text-base font-medium text-gray-600 dark:text-gray-300 disabled:opacity-50"
                >
                  {viewingProfileId === person._id ? (
                    <>
                      Opening Profile <Loader2 className="w-4 h-4 animate-spin" />
                    </>
                  ) : (
                    <>
                      View Full Profile <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {visible.length > PAGE_SIZE && (
          <Pagination page={currentPage} pageSize={PAGE_SIZE} total={visible.length} onPageChange={setPage} />
        )}
      </PageBody>

      <Modal open={showConfirm} onClose={() => !processing && setShowConfirm(false)} label="Confirm Distribution">
        <h2 className="text-xl font-bold text-center">Confirm Distribution</h2>
        <p className="mt-3 text-center text-5xl font-bold tabular-nums text-green-700 dark:text-green-400">
          <span className="sr-only">Token </span>#{selectedPerson?.todayStatus?.tokenNumber}
        </p>
        <dl className="my-5 divide-y divide-gray-100 dark:divide-gray-800">
          <DetailRow label="Name">{selectedPerson?.fullName}</DetailRow>
          <DetailRow label="Aadhaar">{formatAadhaar(selectedPerson?.aadharNumber)}</DetailRow>
          <DetailRow label="Mobile">{selectedPerson?.mobileNumber}</DetailRow>
        </dl>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" disabled={processing} onClick={() => setShowConfirm(false)}>
            Cancel
          </Button>
          <Button loading={processing} onClick={confirmDistribution}>
            Confirm
          </Button>
        </div>
      </Modal>
    </div>
  );
}
