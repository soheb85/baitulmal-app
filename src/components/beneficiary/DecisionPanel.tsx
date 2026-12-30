/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { updateBeneficiaryStatus } from "@/app/actions/updateStatus";
import { isApproved, isRejected } from "@/components/beneficiary/FamilyDetails";
import Button from "@/components/ui/Button";
import { SelectField, TextAreaField } from "@/components/ui/Field";
import { showMessage } from "@/components/ui/Feedback";
import Modal from "@/components/ui/Modal";
import TextField from "@/components/ui/TextField";
import { CUSTOM_AUTHORITY, VERIFICATION_AUTHORITIES } from "@/constants/verification";

type Decision = "ACTIVE" | "BLACKLISTED";

function DecisionForm({ family, decision, onClose, onDone }: { family: any; decision: Decision; onClose: () => void; onDone: () => void | Promise<void> }) {
  const isReject = decision === "BLACKLISTED";
  const [authority, setAuthority] = useState(VERIFICATION_AUTHORITIES[0]);
  const [customAuthority, setCustomAuthority] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAuthority = (authority === CUSTOM_AUTHORITY ? customAuthority : authority).trim();
    if (!finalAuthority) return setError("Please specify the approving/rejecting authority.");
    if (isReject && !reason.trim()) return setError("Please provide a reason for rejection.");

    setError("");
    setSaving(true);
    const result = await updateBeneficiaryStatus(family._id, decision, finalAuthority, reason, date);
    setSaving(false);
    if (!result.success) return setError(result.message);
    onClose();
    showMessage(isReject ? "Family blocked." : "Family approved.", "success");
    await onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">{isReject ? "Reject and block" : "Approve family"}</h2>
        <p className="text-base text-gray-500 dark:text-gray-400 break-words">{family.fullName}</p>
      </div>
      <SelectField
        label={isReject ? "Rejected by" : "Approved by"}
        value={authority}
        onChange={setAuthority}
        options={VERIFICATION_AUTHORITIES.map((name) => ({ value: name, label: name }))}
      />
      {authority === CUSTOM_AUTHORITY && (
        <TextField label="Name of the authority" value={customAuthority} onChange={(e) => setCustomAuthority(e.target.value)} />
      )}
      <TextField label={isReject ? "Date of rejection" : "Date of approval"} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      {isReject && (
        <TextAreaField label="Reason" placeholder="For example: moved out of the area" value={reason} onChange={setReason} />
      )}
      {error && <p role="alert" className="text-base font-medium text-red-600 dark:text-red-400">{error}</p>}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Cancel</Button>
        <Button type="submit" variant={isReject ? "danger" : "primary"} loading={saving}>
          {isReject ? "Block" : "Approve"}
        </Button>
      </div>
    </form>
  );
}

type DecisionPanelProps = {
  family: any;
  onDone: () => void | Promise<void>; // Load the record again
  allowRepeat?: boolean; // Also offer the decision already taken, to correct its authority or date
};

// Approve or reject a family. Used by the verify page and by master search.
export default function DecisionPanel({ family, onDone, allowRepeat }: DecisionPanelProps) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const approved = isApproved(family);
  const rejected = isRejected(family);

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {(!approved || allowRepeat) && (
        <Button icon={CheckCircle2} onClick={() => setDecision("ACTIVE")}>
          {rejected ? "Remove block & approve" : "Approve"}
        </Button>
      )}
      {(!rejected || allowRepeat) && (
        <Button variant="secondary" icon={XCircle} className="text-red-700 dark:text-red-400" onClick={() => setDecision("BLACKLISTED")}>
          {approved ? "Revoke & block" : "Reject / block"}
        </Button>
      )}
      <Modal
        open={decision !== null}
        onClose={() => setDecision(null)}
        label={decision === "BLACKLISTED" ? "Reject and block" : "Approve family"}
      >
        {decision && <DecisionForm family={family} decision={decision} onClose={() => setDecision(null)} onDone={onDone} />}
      </Modal>
    </div>
  );
}
