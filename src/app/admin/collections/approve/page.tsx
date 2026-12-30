/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronRight, FileWarning, MessageSquare, RotateCcw, X, XCircle } from "lucide-react";
import { getPendingChallans, rejectChallan, updateAndApproveChallan } from "@/app/actions/admin/collectionActions";
import { ReceiptList } from "@/components/collections/ChallanDetails";
import FundFields from "@/components/collections/FundFields";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import { TextAreaField } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Modal from "@/components/ui/Modal";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { FUNDS, getChallanTotals } from "@/constants/funds";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { formatDate, formatRupees } from "@/lib/format";
import { getPageCount } from "@/lib/pagination";

const PAGE_SIZE = 10;

// Every corrected amount or receipt range, in words. It is saved with the challan.
function getDiscrepancies(original: any, edited: any) {
  const changes: string[] = [];
  for (const fund of FUNDS) {
    for (const part of ["Cash", "Online"]) {
      const before = Number(original[`${fund.key}${part}`] || 0);
      const after = Number(edited[`${fund.key}${part}`] || 0);
      if (before !== after) changes.push(`${fund.label} ${part}: ${before} -> ${after}`);
    }
    if (!fund.hasBook) continue;
    for (const part of ["From", "To"]) {
      const before = String(original[`${fund.key}${part}`] || "");
      const after = String(edited[`${fund.key}${part}`] || "");
      if (before !== after) changes.push(`${fund.label} ${part} #: ${before || "N/A"} -> ${after || "N/A"}`);
    }
  }
  return changes;
}

function ReviewPanel({ challan, onClose, onDone }: { challan: any; onClose: () => void; onDone: (message: string) => Promise<void> }) {
  const [form, setForm] = useState({ ...challan });
  const [note, setNote] = useState<string>(challan.adminNotes || "");
  const [rejectReason, setRejectReason] = useState("");
  const [dialog, setDialog] = useState<"APPROVE" | "REJECT" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const changes = getDiscrepancies(challan, form);
  const hasChanges = changes.length > 0;
  const totals = getChallanTotals(form);

  const handleRevert = async () => {
    if (await askConfirm("Revert all edited values back to the user's original submission?")) setForm({ ...challan });
  };

  const handleApproveClick = () => {
    if (hasChanges && note.trim().length < 3) {
      return showMessage("Discrepancies detected. You must enter an Admin Audit Note explaining the changes.");
    }
    setDialog("APPROVE");
  };

  const send = async (request: Promise<{ success: boolean; message: string }>) => {
    setSubmitting(true);
    const result = await request;
    setSubmitting(false);
    if (result.success) await onDone(result.message);
    else showMessage(result.message);
  };

  const handleApprove = () => {
    const adminNotes = hasChanges ? `[SYSTEM DETECTED CORRECTIONS]\n${changes.join("\n")}\n\n[ADMIN REMARK]\n${note}` : note;
    send(updateAndApproveChallan(challan._id, { ...form, adminNotes }));
  };

  return (
    <>
      <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-200 dark:border-gray-800">
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold truncate">{challan.submittedByName}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {challan.challanNumber}, {formatDate(challan.collectionDate)}
          </p>
        </div>
        {hasChanges && <IconButton icon={RotateCcw} label="Revert to the original" onClick={handleRevert} />}
        <IconButton icon={X} label="Close" onClick={onClose} />
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <p className="flex items-start gap-2 text-base text-gray-600 dark:text-gray-300">
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0 text-amber-600" />
          Count the cash and compare the receipts. A changed value needs an audit note.
        </p>
        {FUNDS.map((fund) => (
          <FundFields key={fund.key} fund={fund} values={form} onChange={(field, value) => setForm((prev: any) => ({ ...prev, [field]: value }))} />
        ))}
        {challan.receiptBreakdown?.length > 0 && (
          <Card title={`Receipts (${challan.receiptBreakdown.length})`}>
            <ReceiptList receipts={challan.receiptBreakdown} />
          </Card>
        )}
        {challan.notes && (
          <Notice tone="info" icon={MessageSquare} title="Submitter's notes">
            <p className="whitespace-pre-line">{challan.notes}</p>
          </Notice>
        )}
        {hasChanges && (
          <Notice tone="danger" icon={FileWarning} title="You changed">
            <ul className="space-y-0.5">{changes.map((change) => <li key={change}>{change}</li>)}</ul>
          </Notice>
        )}
        <TextAreaField
          label={hasChanges ? "Audit note (required)" : "Audit note (optional)"}
          placeholder={hasChanges ? "Explain why you changed the amounts" : ""}
          value={note}
          onChange={setNote}
        />
      </div>

      <div className="p-5 border-t border-gray-200 dark:border-gray-800">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formatRupees(totals.cash)} cash, {formatRupees(totals.online)} online
          </p>
          <p className="text-2xl font-bold tabular-nums">{formatRupees(totals.total)}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={XCircle} className="text-red-700 dark:text-red-400" onClick={() => setDialog("REJECT")}>Reject</Button>
          <Button icon={CheckCircle2} onClick={handleApproveClick}>Approve</Button>
        </div>
      </div>

      <Modal open={dialog === "APPROVE"} onClose={() => !submitting && setDialog(null)} label="Confirm approval">
        <h2 className="text-xl font-bold text-center">Confirm approval</h2>
        <p className="mt-3 text-center text-4xl font-bold tabular-nums text-green-700 dark:text-green-400">{formatRupees(totals.total)}</p>
        <p className="mt-2 mb-5 text-center text-base text-gray-500 dark:text-gray-400">This cannot be changed here afterwards.</p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" disabled={submitting} onClick={() => setDialog(null)}>Cancel</Button>
          <Button loading={submitting} onClick={handleApprove}>Confirm</Button>
        </div>
      </Modal>

      <Modal open={dialog === "REJECT"} onClose={() => !submitting && setDialog(null)} label="Reject challan">
        <h2 className="mb-4 text-xl font-bold">Reject challan</h2>
        <TextAreaField label="Reason" placeholder="For example: ₹500 missing in the bag" value={rejectReason} onChange={setRejectReason} />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="secondary" disabled={submitting} onClick={() => setDialog(null)}>Cancel</Button>
          <Button variant="danger" loading={submitting} disabled={!rejectReason.trim()} onClick={() => send(rejectChallan(challan._id, rejectReason))}>
            Reject
          </Button>
        </div>
      </Modal>
    </>
  );
}

export default function ApprovalPage() {
  const { isNavigating, handleBack } = useBackNavigation("/admin/collections");
  const [pending, setPending] = useState<any[] | null>(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState<any>(null);

  const loadPending = useCallback(async () => {
    const result = await getPendingChallans();
    if (result.success) setPending(result.challans);
    else setError(result.message || "Could not load the challans.");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the server answers
    loadPending();
  }, [loadPending]);

  const handleDone = async (message: string) => {
    setReviewing(null);
    showMessage(message, "success");
    await loadPending();
  };

  if (isNavigating) return <NavigationLoader message="Opening collections..." />;

  const total = pending?.length ?? 0;
  const currentPage = Math.min(page, getPageCount(total, PAGE_SIZE));

  return (
    <div className="w-full">
      <PageHeader title="Approvals" subtitle={pending ? `${total} pending` : "Loading..."} onBack={() => handleBack()} />

      <PageBody width="narrow">
        {error && <Notice tone="danger" icon={AlertTriangle} title={error} />}
        {!pending && !error && <ListSkeleton />}
        {pending && total === 0 && (
          <EmptyState icon={CheckCircle2} title="All verified">No collection is waiting for approval.</EmptyState>
        )}
        <ul className="space-y-3">
          {pending?.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((challan) => (
            <li key={challan._id}>
              <button
                type="button"
                onClick={() => setReviewing(challan)}
                className="w-full p-4 flex items-center gap-3 text-left rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-green-600"
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-lg font-semibold text-gray-900 dark:text-white truncate">{challan.submittedByName}</span>
                  <span className="block text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(challan.collectionDate)}, {challan.challanNumber}
                  </span>
                  <span className="block mt-1 text-sm text-gray-600 dark:text-gray-300">
                    {formatRupees(challan.totalCashSubmitted)} cash, {formatRupees(challan.totalOnlineSubmitted)} online
                  </span>
                </span>
                <span className="shrink-0 text-xl font-bold tabular-nums text-gray-900 dark:text-white">{formatRupees(challan.grandTotal)}</span>
                <ChevronRight className="w-5 h-5 shrink-0 text-gray-400" />
              </button>
            </li>
          ))}
        </ul>
        {total > PAGE_SIZE && <Pagination page={currentPage} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />}
      </PageBody>

      <Modal open={reviewing !== null} onClose={() => setReviewing(null)} label="Review challan" layout="panel" className="max-w-xl">
        {reviewing && <ReviewPanel key={reviewing._id} challan={reviewing} onClose={() => setReviewing(null)} onDone={handleDone} />}
      </Modal>
    </div>
  );
}
