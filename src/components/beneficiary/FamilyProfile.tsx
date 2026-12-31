/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import {
  CycleCard,
  DecisionNotice,
  HistoryCard,
  HousingCard,
  IdentityCard,
  IncomeCard,
  MembersCard,
  NeedsCard,
  PastCyclesCard,
  RecordCard,
  RemarksNotice,
  StatusBadge,
} from "@/components/beneficiary/FamilyDetails";
import RationDots from "@/components/beneficiary/RationDots";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Notice from "@/components/ui/Notice";
import Segmented from "@/components/ui/Segmented";
import { getRationLimit, getRationYear } from "@/lib/cycle";
import { hasLiveToken } from "@/lib/queue";

type Tab = "OVERVIEW" | "MEMBERS" | "RATION";

function QueueNotice({ family }: { family: any }) {
  const today = family.todayStatus;
  // searchBeneficiary already drops old tokens and leaves out the date; a full record still has it
  const isWaiting = today?.status === "CHECKED_IN" && (!today.queueDate || hasLiveToken(today));
  if (isWaiting) return <Notice tone="info" icon={Clock} title={`In the queue now: Token #${today.tokenNumber}`} />;
  if (family.distributedYears?.includes(getRationYear())) {
    return <Notice tone="success" icon={CheckCircle2} title={`Ration collected for Ramzan ${getRationYear()}`} />;
  }
  return null;
}

type FamilyProfileProps = {
  family: any;
  cycleAction?: React.ReactNode; // Shown in the cycle card
  children?: React.ReactNode; // Shown under the name, for the screen's own buttons
};

// A family's whole record in three tabs
export default function FamilyProfile({ family, cycleAction, children }: FamilyProfileProps) {
  const [tab, setTab] = useState<Tab>("OVERVIEW");
  const memberCount = family.familyMembersDetail?.length || 0;

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4">
      <div className="surface p-4 sm:p-5 flex items-start gap-4">
        <Avatar name={family.fullName} size="lg" blocked={family.status === "BLACKLISTED"} />
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl lg:text-3xl font-semibold leading-tight tracking-tight text-gray-900 dark:text-white break-words">{family.fullName}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <StatusBadge status={family.status} />
            {family.isException && <Badge tone="amber">Special exception</Badge>}
            <Badge>{family.area || family.currentPincode}</Badge>
            <RationDots taken={family.distributedYears?.length || 0} limit={getRationLimit(family)} />
          </div>
        </div>
      </div>

      {children}
      <QueueNotice family={family} />
      <DecisionNotice family={family} />

      <Segmented
        label="Parts of the record"
        value={tab}
        onChange={setTab}
        options={[
          { value: "OVERVIEW", label: "Overview" },
          { value: "MEMBERS", label: `Members (${memberCount})` },
          { value: "RATION", label: "Ration" },
        ]}
      />

      {tab === "OVERVIEW" && (
        <div className="md:columns-2 gap-4 [&>*]:mb-4 [&>*]:break-inside-avoid">
          <IdentityCard family={family} />
          <HousingCard family={family} />
          <IncomeCard family={family} />
          <NeedsCard family={family} />
          <RecordCard family={family} />
          <RemarksNotice family={family} />
        </div>
      )}
      {tab === "MEMBERS" && <MembersCard family={family} />}
      {tab === "RATION" && (
        <div className="md:columns-2 gap-4 [&>*]:mb-4 [&>*]:break-inside-avoid">
          <CycleCard family={family}>{cycleAction}</CycleCard>
          <HistoryCard family={family} />
          <PastCyclesCard family={family} />
        </div>
      )}
    </div>
  );
}
