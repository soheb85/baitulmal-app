/* eslint-disable @typescript-eslint/no-explicit-any */
import { AlertTriangle, Check, FileText, Phone, ShieldAlert, ShieldCheck, StickyNote } from "lucide-react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import CopyButton from "@/components/ui/CopyButton";
import DetailRow from "@/components/ui/DetailRow";
import Notice from "@/components/ui/Notice";
import { getRationLimit, needsReverification } from "@/lib/cycle";
import { formatAadhaar, formatDate, formatLabel, formatRupees } from "@/lib/format";

// The parts of a family's record, shared by the screens that show it.
// "family" is the record returned by searchBeneficiary.
type Props = { family: any };

const LIST = "divide-y divide-gray-100 dark:divide-gray-800";

const STATUS_TONES: Record<string, BadgeTone> = { ACTIVE: "green", ON_HOLD: "amber", BLACKLISTED: "red" };

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONES[status] ?? "gray"}>{formatLabel(status)}</Badge>;
}

export const isApproved = (family: any) => Boolean(family.approvedBy?.trim() && family.status === "ACTIVE");
export const isRejected = (family: any) => Boolean(family.status === "BLACKLISTED" || family.rejectionBy?.trim());

// Saved as "Blocked/Rejected By X on DATE. Reason: Y". The notice shows X and the date on their own lines.
const getPlainReason = (reason: string) => reason.replace(/^Blocked\/Rejected By .*? on [\d/]+\. Reason: /, "");

export function DecisionNotice({ family }: Props) {
  const approved = isApproved(family);
  const rejected = isRejected(family);
  if (!approved && !rejected) return null;

  const decidedOn = family.approvedAt || family.updatedAt;
  return (
    <Notice
      tone={approved ? "success" : "danger"}
      icon={approved ? ShieldCheck : ShieldAlert}
      title={approved ? "Officially Verified" : "Account Restricted"}
    >
      <p>{approved ? `Approved by: ${family.approvedBy}` : `Rejected by: ${family.rejectionBy || "System Admin"}`}</p>
      {rejected && family.rejectionReason && <p>Reason: {getPlainReason(family.rejectionReason)}</p>}
      {decidedOn && <p>Date of decision: {formatDate(decidedOn)}</p>}
    </Notice>
  );
}

export function RemarksNotice({ family }: Props) {
  if (!family.comments) return null;
  return (
    <Notice tone="warning" icon={FileText} title="Admin Remarks">
      <p className="whitespace-pre-line">{family.comments}</p>
    </Notice>
  );
}

// One box per ration of the verification, with the year it was taken. "children" goes below, for buttons.
export function CycleCard({ family, children }: Props & { children?: React.ReactNode }) {
  const years: number[] = [...(family.distributedYears || [])].sort((a, b) => a - b);
  const limit = getRationLimit(family);
  const cycle = family.verificationCycle;
  const isDue = needsReverification(family);
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">3-Year Cycle</h3>
        <Badge tone={isDue ? "amber" : "green"}>{isDue ? "Re-verification due" : "Valid"}</Badge>
      </div>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {years.length} of {limit} rations taken
      </p>
      <ol className="mt-3 flex flex-wrap gap-2">
        {Array.from({ length: Math.max(limit, years.length) }, (_, i) => (
          <li
            key={i}
            className={`flex-1 min-w-16 h-14 flex flex-col items-center justify-center rounded-xl text-base font-semibold tabular-nums ${
              years[i]
                ? "bg-green-700 text-white"
                : "border border-dashed border-gray-300 dark:border-gray-700 text-gray-400"
            }`}
          >
            {years[i] ? <Check className="w-4 h-4" /> : null}
            {years[i] ?? `Year ${i + 1}`}
          </li>
        ))}
      </ol>
      <dl className={`mt-4 ${LIST}`}>
        <DetailRow label="Started">{formatDate(cycle?.startDate)}</DetailRow>
        <DetailRow label="Valid until">{formatDate(cycle?.endDate)}</DetailRow>
        {cycle?.extraYear && <DetailRow label="One more year allowed by">{cycle.extraYearBy || "Super admin"}</DetailRow>}
      </dl>
      {children && <div className="mt-4">{children}</div>}
    </Card>
  );
}

export function IdentityCard({ family }: Props) {
  return (
    <Card title="Identity">
      <dl className={LIST}>
        <DetailRow label="Aadhaar">
          <CopyButton value={String(family.aadharNumber || "")} label="Copy Aadhaar number">
            {formatAadhaar(family.aadharNumber)}
          </CopyButton>
        </DetailRow>
        <DetailRow label="Mobile">
          <a href={`tel:${family.mobileNumber}`} className="min-h-11 inline-flex items-center gap-2 text-green-700 dark:text-green-400">
            <Phone className="w-4 h-4" /> {family.mobileNumber}
          </a>
        </DetailRow>
        <DetailRow label="Gender">{formatLabel(family.gender)}</DetailRow>
        <DetailRow label="Husband status">{formatLabel(family.husbandStatus)}</DetailRow>
      </dl>
    </Card>
  );
}

export function HousingCard({ family }: Props) {
  const differs = family.aadharPincode && family.aadharPincode !== family.currentPincode;
  return (
    <Card title="Housing & Address">
      <p className="mb-3 text-base leading-snug text-gray-900 dark:text-white break-words">{family.currentAddress}</p>
      <dl className={LIST}>
        <DetailRow label="Area">{family.area || "N/A"}</DetailRow>
        <DetailRow label="Pincode">{family.currentPincode}</DetailRow>
        <DetailRow label="House">{formatLabel(family.housingType)}</DetailRow>
        {family.housingType === "RENT" && <DetailRow label="Rent">{formatRupees(family.rentAmount)}</DetailRow>}
      </dl>
      {differs && (
        <p className="mt-3 flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          The Aadhaar card has another pincode ({family.aadharPincode}). The family may have moved.
        </p>
      )}
    </Card>
  );
}

export function IncomeCard({ family }: Props) {
  return (
    <Card title="Income">
      <dl className={LIST}>
        {family.isEarning ? (
          <>
            <DetailRow label="Applicant's work">{family.occupation}</DetailRow>
            <DetailRow label="Applicant, monthly">{formatRupees(family.monthlyIncome)}</DetailRow>
          </>
        ) : (
          <DetailRow label="Applicant">Not earning</DetailRow>
        )}
        <DetailRow label="Family total">{formatRupees(family.totalFamilyIncome)}</DetailRow>
      </dl>
    </Card>
  );
}

export function NeedsCard({ family }: Props) {
  const problems: string[] = family.problems || [];
  return (
    <Card title="Problems reported">
      {problems.length === 0 ? (
        <p className="text-base text-gray-500 dark:text-gray-400">None recorded</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {problems.map((problem) => (
            <li key={problem} className="max-w-full px-3 py-1.5 rounded-xl text-base break-words bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200">
              {problem}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function RecordCard({ family }: Props) {
  return (
    <Card title="Record">
      <dl className={LIST}>
        <DetailRow label="Referenced by">{family.referencedBy || "Direct walk-in"}</DetailRow>
        <DetailRow label="Registered by">{family.createdBy || "System"}</DetailRow>
        <DetailRow label="Registered on">{formatDate(family.createdAt)}</DetailRow>
        <DetailRow label="Last updated">{formatDate(family.updatedAt)}</DetailRow>
      </dl>
    </Card>
  );
}

export function MembersCard({ family }: Props) {
  const members: any[] = family.familyMembersDetail || [];
  const counts = [
    ["Sons", family.sons],
    ["Daughters", family.daughters],
    ["Others", family.otherDependents],
    ["Earning", family.earningMembersCount],
  ];
  return (
    <Card title={`Family Members (${members.length})`}>
      <div className="@container">
        <dl className="mb-4 grid grid-cols-2 @xs:grid-cols-4 gap-2 text-center">
          {counts.map(([label, count]) => (
            <div key={label} className="flex flex-col-reverse py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60">
              <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
              <dd className="text-xl font-bold text-gray-900 dark:text-white">{count || 0}</dd>
            </div>
          ))}
        </dl>
      </div>
      {members.length === 0 && <p className="text-base text-gray-500 dark:text-gray-400">No members added</p>}
      <ul className={LIST}>
        {members.map((member, index) => (
          <li key={member._id || index} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 text-base font-medium text-gray-900 dark:text-white break-words">{member.name}</p>
              <p className="shrink-0 text-sm text-gray-500 dark:text-gray-400">
                {formatLabel(member.relation)}, {member.age} yrs
              </p>
            </div>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {formatLabel(member.maritalStatus)}
              {member.livesWithFamily === false && ", lives elsewhere"}
            </p>
            {member.isEarning && (
              <p className="mt-1 text-sm text-green-700 dark:text-green-400 break-words">
                Earning: {member.occupation} ({formatRupees(member.monthlyIncome)})
              </p>
            )}
            {member.isStudying && (
              <p className="mt-1 text-sm text-blue-700 dark:text-blue-400 break-words">
                Student: {member.classStandard || "class not given"} at {member.schoolName || "school not given"}
              </p>
            )}
            {member.memberNotes && (
              <p className="mt-1 flex items-start gap-1.5 text-sm text-amber-800 dark:text-amber-300">
                <StickyNote className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="min-w-0 break-words">{member.memberNotes}</span>
              </p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function HistoryCard({ family }: Props) {
  const history: any[] = [...(family.distributionHistory || [])].reverse();
  return (
    <Card title={`Ration history (${history.length})`}>
      {history.length === 0 && <p className="text-base text-gray-500 dark:text-gray-400">No ration collected yet</p>}
      <ul className={LIST}>
        {history.map((entry, index) => (
          <li key={entry._id || index} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <span className="text-lg font-bold tabular-nums text-gray-900 dark:text-white">{entry.year}</span>
            <span className="flex-1 text-base text-gray-600 dark:text-gray-300">{formatDate(entry.date)}</span>
            {entry.tokenNumber && <Badge>Token #{entry.tokenNumber}</Badge>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function PastCyclesCard({ family }: Props) {
  const cycles: any[] = [...(family.pastCycles || [])].reverse();
  if (cycles.length === 0) return null;
  return (
    <Card title={`Earlier verifications (${cycles.length})`}>
      <ul className={LIST}>
        {cycles.map((cycle, index) => (
          <li key={cycle._id || index} className="py-2.5 first:pt-0 last:pb-0">
            <p className="text-base font-medium text-gray-900 dark:text-white">
              {formatDate(cycle.startDate)} to {formatDate(cycle.endDate)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {cycle.distributedYears?.length ? `Ration taken: ${cycle.distributedYears.join(", ")}` : "No ration taken"}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
