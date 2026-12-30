/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Search, Users } from "lucide-react";
import { getLiveQueue, markDistributed } from "@/app/actions/distributionActions";
import { getStock } from "@/app/actions/inventoryActions";
import QueueCard from "@/components/distribution/QueueCard";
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
import { formatAadhaar } from "@/lib/format";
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
        <dl className="surface grid grid-cols-3 text-center divide-x divide-gray-200 dark:divide-gray-800">
          {[
            { label: "In Queue", value: queue.length },
            { label: "Distributed", value: distributedCount },
            { label: "Kits in stock", value: stock ?? "..." },
          ].map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse px-2 py-4">
              <dt className="mt-1 text-sm sm:text-base text-gray-500 dark:text-gray-400">{figure.label}</dt>
              <dd className="text-3xl font-semibold leading-tight text-gray-900 dark:text-white">{figure.value}</dd>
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
          {shown.map((person) => (
            <QueueCard
              key={person._id}
              person={person}
              isNext={person._id === queue[0]?._id}
              isOpening={viewingProfileId === person._id}
              onGive={() => handleDistribute(person)}
              onOpenProfile={() => handleViewProfile(person._id)}
            />
          ))}
        </ul>
        {visible.length > PAGE_SIZE && (
          <Pagination page={currentPage} pageSize={PAGE_SIZE} total={visible.length} onPageChange={setPage} />
        )}
      </PageBody>

      <Modal open={showConfirm} onClose={() => !processing && setShowConfirm(false)} label="Confirm Distribution">
        <h2 className="text-xl font-bold text-center">Confirm Distribution</h2>
        <p className="mt-3 text-center text-6xl font-semibold tracking-tight text-green-700 dark:text-green-400">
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
