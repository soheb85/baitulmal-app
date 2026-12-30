/* eslint-disable @typescript-eslint/no-explicit-any */
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import DetailRow from "@/components/ui/DetailRow";
import { FUNDS } from "@/constants/funds";
import { formatDate, formatLabel, formatRupees } from "@/lib/format";

const STATUS_TONES: Record<string, BadgeTone> = { PENDING: "amber", APPROVED: "green", REJECTED: "red" };

export function ChallanStatus({ status }: { status: string }) {
  return <Badge tone={STATUS_TONES[status] ?? "gray"}>{formatLabel(status)}</Badge>;
}

export function ReceiptList({ receipts }: { receipts: any[] }) {
  return (
    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
      {receipts.map((receipt, index) => (
        <li key={receipt._id || index} className="flex items-center justify-between gap-3 py-2">
          <span className="min-w-0">
            <span className="block text-base font-medium break-words">
              No. {receipt.receiptNumber}
              {receipt.donorName && `, ${receipt.donorName}`}
            </span>
            <span className="block text-sm text-gray-500 dark:text-gray-400">
              {formatLabel(receipt.fundCategory)}, {formatLabel(receipt.paymentMode)}
              {receipt.receiptBookNumber && `, book ${receipt.receiptBookNumber}`}
            </span>
          </span>
          <span className="shrink-0 text-base font-semibold tabular-nums">{formatRupees(receipt.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

// The whole challan, to read only
export default function ChallanDetails({ challan }: { challan: any }) {
  return (
    <div className="space-y-5">
      <dl className="divide-y divide-gray-100 dark:divide-gray-800">
        <DetailRow label="Submitted by">{challan.submittedByName}</DetailRow>
        <DetailRow label="Collection date">{formatDate(challan.collectionDate)}</DetailRow>
        {FUNDS.map((fund) => {
          const book = challan[`${fund.key}ReceiptBookNumber`];
          const from = challan[`${fund.key}From`];
          const to = challan[`${fund.key}To`];
          return (
            <DetailRow key={fund.key} label={fund.label}>
              <span className="block">{formatRupees(challan[`${fund.key}Cash`])} cash</span>
              <span className="block">{formatRupees(challan[`${fund.key}Online`])} online</span>
              {(book || from || to) && (
                <span className="block text-sm font-normal text-gray-500 dark:text-gray-400">
                  Book {book || "N/A"}, no. {from || "?"} to {to || "?"}
                </span>
              )}
            </DetailRow>
          );
        })}
        <DetailRow label="Total">{formatRupees(challan.grandTotal)}</DetailRow>
        {challan.approvedByName && (
          <DetailRow label={challan.status === "REJECTED" ? "Rejected by" : "Approved by"}>
            {challan.approvedByName}, {formatDate(challan.approvedAt)}
          </DetailRow>
        )}
      </dl>
      {challan.notes && (
        <div>
          <h3 className="text-sm text-gray-500 dark:text-gray-400">Submitter&apos;s notes</h3>
          <p className="text-base whitespace-pre-line break-words">{challan.notes}</p>
        </div>
      )}
      {challan.adminNotes && (
        <div>
          <h3 className="text-sm text-gray-500 dark:text-gray-400">Approver&apos;s notes</h3>
          <p className="text-base whitespace-pre-line break-words">{challan.adminNotes}</p>
        </div>
      )}
      {challan.receiptBreakdown?.length > 0 && (
        <div>
          <h3 className="text-base font-semibold">Receipts ({challan.receiptBreakdown.length})</h3>
          <ReceiptList receipts={challan.receiptBreakdown} />
        </div>
      )}
    </div>
  );
}
