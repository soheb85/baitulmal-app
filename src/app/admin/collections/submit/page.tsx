"use client";

import { useState } from "react";
import { CheckCircle2, Plus, Receipt, RotateCcw, Save, Trash2 } from "lucide-react";
import { submitDailyChallan } from "@/app/actions/admin/collectionActions";
import FundFields from "@/components/collections/FundFields";
import ActionBar from "@/components/ui/ActionBar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import { SelectField, TextAreaField } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Segmented from "@/components/ui/Segmented";
import TextField from "@/components/ui/TextField";
import { FUNDS, getChallanTotals } from "@/constants/funds";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { formatLabel, formatRupees } from "@/lib/format";

type EntryMode = "SUMMARY" | "RECEIPT_WISE";
type ReceiptEntry = {
  id: number;
  receiptBookNumber: string;
  receiptNumber: string;
  fundCategory: string;
  paymentMode: string;
  amount: string;
  donorName: string;
};

// Today's date in India, as YYYY-MM-DD
const getISTDateString = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().split("T")[0];

const getEmptyForm = (): Record<string, string> => ({
  collectionDate: getISTDateString(),
  baitulmalReceiptBookNumber: "", baitulmalFrom: "", baitulmalTo: "", baitulmalCash: "", baitulmalOnline: "",
  madarsaReceiptBookNumber: "", madarsaFrom: "", madarsaTo: "", madarsaCash: "", madarsaOnline: "",
  fitraCash: "", fitraOnline: "",
  notes: "",
});

const EMPTY_RECEIPT = { receiptBookNumber: "", receiptNumber: "", fundCategory: "BAITULMAL", paymentMode: "CASH", amount: "", donorName: "" };

// The six amounts of a challan, added up from single receipts
function addUpReceipts(receipts: ReceiptEntry[]) {
  const amounts: Record<string, number> = {};
  for (const fund of FUNDS) {
    for (const mode of ["Cash", "Online"]) {
      amounts[`${fund.key}${mode}`] = receipts
        .filter((r) => r.fundCategory === fund.key.toUpperCase() && r.paymentMode === mode.toUpperCase())
        .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    }
  }
  return amounts;
}

export default function SubmitCollectionPage() {
  const { isNavigating, handleBack } = useBackNavigation("/admin/collections");
  const [mode, setMode] = useState<EntryMode>("SUMMARY");
  const [form, setForm] = useState(getEmptyForm);
  const [receipts, setReceipts] = useState<ReceiptEntry[]>([]);
  const [newReceipt, setNewReceipt] = useState(EMPTY_RECEIPT);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState("");

  const setField = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const amounts = mode === "SUMMARY"
    ? Object.fromEntries(FUNDS.flatMap((f) => [`${f.key}Cash`, `${f.key}Online`]).map((k) => [k, Number(form[k]) || 0]))
    : addUpReceipts(receipts);
  const totals = getChallanTotals(amounts);

  const handleReset = async () => {
    if (!(await askConfirm("Are you sure you want to clear the entire form?", { confirmLabel: "Yes, clear", danger: true }))) return;
    setForm(getEmptyForm());
    setReceipts([]);
    setNewReceipt(EMPTY_RECEIPT);
  };

  const addReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReceipt.receiptNumber.trim() || !(Number(newReceipt.amount) > 0)) {
      return showMessage("Enter the receipt number and the amount.");
    }
    setReceipts([{ ...newReceipt, id: Date.now() }, ...receipts]);
    // The book, fund and mode are usually the same for the next receipt
    setNewReceipt({ ...newReceipt, receiptNumber: "", amount: "", donorName: "" });
  };

  const handleSubmit = async () => {
    if (totals.total <= 0) return showMessage("Total collection amount cannot be zero.");
    const confirmed = await askConfirm(
      `Submit ${formatRupees(totals.total)} for approval?\n\nCash: ${formatRupees(totals.cash)}\nOnline: ${formatRupees(totals.online)}`
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      const result = await submitDailyChallan({
        ...form,
        ...amounts,
        receiptBreakdown: mode === "RECEIPT_WISE" ? [...receipts].reverse() : [],
      });
      if (result.success) {
        setDone(result.message);
        window.scrollTo({ top: 0 });
        setTimeout(() => handleBack(), 2000);
        return; // Stay locked, so it cannot be sent twice
      }
      showMessage(result.message);
    } catch {
      showMessage("A connection error occurred. Check the challan list before you submit again.");
    }
    setLoading(false);
  };

  if (isNavigating) return <NavigationLoader message="Opening collections..." />;

  return (
    <div className="w-full">
      <PageHeader title="New challan" subtitle="Submit a collection for approval" onBack={() => handleBack()}>
        <IconButton icon={RotateCcw} label="Clear the form" onClick={handleReset} />
      </PageHeader>

      <PageBody width="narrow">
        {done && <Notice tone="success" icon={CheckCircle2} title={done} />}

        <TextField label="Collection date" type="date" value={form.collectionDate} onChange={(e) => setField("collectionDate", e.target.value)} />
        <Segmented
          label="How to enter the amounts"
          value={mode}
          onChange={setMode}
          options={[{ value: "SUMMARY", label: "Totals per fund" }, { value: "RECEIPT_WISE", label: "Receipt by receipt" }]}
        />

        {mode === "SUMMARY" && FUNDS.map((fund) => <FundFields key={fund.key} fund={fund} values={form} onChange={setField} />)}

        {mode === "RECEIPT_WISE" && (
          <>
            <Card title="Add a receipt">
              <form onSubmit={addReceipt} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <TextField label="Book no." value={newReceipt.receiptBookNumber} onChange={(e) => setNewReceipt({ ...newReceipt, receiptBookNumber: e.target.value })} />
                  <TextField label="Receipt no." value={newReceipt.receiptNumber} onChange={(e) => setNewReceipt({ ...newReceipt, receiptNumber: e.target.value })} />
                  <SelectField
                    label="Fund"
                    value={newReceipt.fundCategory}
                    onChange={(fundCategory) => setNewReceipt({ ...newReceipt, fundCategory })}
                    options={FUNDS.map((fund) => ({ value: fund.key.toUpperCase(), label: fund.label }))}
                  />
                  <SelectField
                    label="Paid by"
                    value={newReceipt.paymentMode}
                    onChange={(paymentMode) => setNewReceipt({ ...newReceipt, paymentMode })}
                    options={[{ value: "CASH", label: "Cash" }, { value: "ONLINE", label: "Online" }]}
                  />
                  <TextField
                    label="Amount (₹)"
                    inputMode="decimal"
                    value={newReceipt.amount}
                    onChange={(e) => setNewReceipt({ ...newReceipt, amount: e.target.value.replace(/[^\d.]/g, "") })}
                  />
                  <TextField label="Donor (optional)" value={newReceipt.donorName} onChange={(e) => setNewReceipt({ ...newReceipt, donorName: e.target.value })} />
                </div>
                <Button type="submit" variant="secondary" icon={Plus}>Add to list</Button>
              </form>
            </Card>

            {receipts.length === 0 ? (
              <EmptyState icon={Receipt} title="No receipts added yet" />
            ) : (
              <Card title={`Receipts (${receipts.length})`}>
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {receipts.map((receipt) => (
                    <li key={receipt.id} className="flex items-center gap-3 py-2">
                      <span className="flex-1 min-w-0">
                        <span className="block text-base font-medium text-gray-900 dark:text-white break-words">
                          No. {receipt.receiptNumber}{receipt.donorName && `, ${receipt.donorName}`}
                        </span>
                        <span className="block text-sm text-gray-500 dark:text-gray-400">
                          {formatLabel(receipt.fundCategory)}, {formatLabel(receipt.paymentMode)}
                          {receipt.receiptBookNumber && `, book ${receipt.receiptBookNumber}`}
                        </span>
                      </span>
                      <span className="text-base font-semibold tabular-nums text-gray-900 dark:text-white">{formatRupees(receipt.amount)}</span>
                      <IconButton
                        icon={Trash2}
                        label={`Remove receipt ${receipt.receiptNumber}`}
                        className="text-red-600 dark:text-red-400"
                        onClick={() => setReceipts(receipts.filter((r) => r.id !== receipt.id))}
                      />
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </>
        )}

        <TextAreaField label="Notes for the approver" rows={2} value={form.notes} onChange={(value) => setField("notes", value)} />
      </PageBody>

      <ActionBar>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <dl className="flex-1 grid grid-cols-3 gap-2">
            {[["Cash", totals.cash], ["Online", totals.online], ["Total", totals.total]].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
                <dd className="text-lg font-bold tabular-nums text-gray-900 dark:text-white truncate">{formatRupees(value)}</dd>
              </div>
            ))}
          </dl>
          <Button icon={Save} className="sm:w-auto" loading={loading} disabled={totals.total <= 0} onClick={handleSubmit}>
            Submit for approval
          </Button>
        </div>
      </ActionBar>
    </div>
  );
}
