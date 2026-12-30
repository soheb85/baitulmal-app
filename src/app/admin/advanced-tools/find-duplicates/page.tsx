/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Trash2 } from "lucide-react";
import { resolveDuplicate, scanForDuplicates } from "@/app/actions/admin/duplicateActions";
import ToolPage from "@/components/admin/ToolPage";
import { StatusBadge } from "@/components/beneficiary/FamilyDetails";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Pagination from "@/components/ui/Pagination";
import Segmented from "@/components/ui/Segmented";
import { formatAadhaar, formatLabel } from "@/lib/format";

type ScanType = "ADDRESS" | "MOBILE" | "AADHAAR" | "NAMES";

const TYPES: { value: ScanType; label: string }[] = [
  { value: "ADDRESS", label: "Address" },
  { value: "MOBILE", label: "Mobile" },
  { value: "AADHAAR", label: "Aadhaar" },
  { value: "NAMES", label: "Names" },
];
const PAGE_SIZE = 10;

export default function FindDuplicatesPage() {
  const [type, setType] = useState<ScanType>("ADDRESS");
  const [groups, setGroups] = useState<any[] | null>(null); // null while scanning
  const [page, setPage] = useState(1);
  const [scan, setScan] = useState(0); // Counts up to scan again
  const [savingId, setSavingId] = useState("");

  useEffect(() => {
    let stillWanted = true;
    scanForDuplicates(type).then((result) => {
      if (!stillWanted) return;
      setGroups(result.success ? result.data : []);
      if (!result.success) showMessage(result.message);
    });
    return () => { stillWanted = false; };
  }, [type, scan]);

  const handleResolve = async (family: any, action: "DELETE" | "BLACKLIST") => {
    const question = action === "DELETE"
      ? `Delete ${family.fullName} for good? This cannot be undone.`
      : `Block ${family.fullName}? The family gets no ration until an admin approves it again.`;
    if (!(await askConfirm(question, { confirmLabel: action === "DELETE" ? "Yes, delete" : "Yes, block", danger: true }))) return;
    setSavingId(family._id);
    const result = await resolveDuplicate(family._id, action);
    setSavingId("");
    if (!result.success) return showMessage(result.message);
    showMessage(action === "DELETE" ? "Family deleted." : "Family blocked.", "success");
    setScan(scan + 1);
  };

  const currentPage = Math.min(page, Math.max(1, Math.ceil((groups?.length || 0) / PAGE_SIZE)));

  return (
    <ToolPage title="Duplicate finder" subtitle="One home, one kit" width="wide">
      <p className="text-base text-gray-600 dark:text-gray-300">
        Compare the family members to see if two records belong to the same home. The same address or name alone is no proof.
      </p>
      <Segmented
        label="Compare by"
        value={type}
        onChange={(value) => { setType(value); setGroups(null); setPage(1); }}
        options={TYPES}
        className="max-w-xl"
      />

      {!groups && <ListSkeleton />}
      {groups?.length === 0 && <EmptyState icon={CheckCircle2} title="No duplicates found" />}
      {groups?.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((group) => (
        <Card key={group.sharedValue} className="space-y-4">
          <div className="flex items-start gap-3">
            <h2 className="flex-1 min-w-0 text-lg font-semibold text-gray-900 dark:text-white break-words">
              {type === "AADHAAR" ? formatAadhaar(group.sharedValue) : group.sharedValue}
            </h2>
            <Badge tone="amber">{group.count} families</Badge>
          </div>
          <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            {group.profiles.map((family: any) => (
              <li key={family._id} className="min-w-0 p-4 flex flex-col gap-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950">
                <div className="flex items-start gap-2">
                  <p className="flex-1 min-w-0 text-base font-semibold text-gray-900 dark:text-white break-words">{family.fullName}</p>
                  <StatusBadge status={family.status} />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 tabular-nums">
                  Mobile {family.mobileNumber}<br />Aadhaar {formatAadhaar(family.aadharNumber)}
                </p>
                <p className="flex-1 text-base text-gray-700 dark:text-gray-300 break-words">
                  {family.familyMembersDetail?.length > 0
                    ? family.familyMembersDetail.map((member: any) => `${member.name} (${formatLabel(member.relation)})`).join(", ")
                    : "No members listed"}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="secondary"
                    icon={Ban}
                    className="min-h-11 px-2 rounded-xl"
                    disabled={savingId !== "" || family.status === "BLACKLISTED"}
                    onClick={() => handleResolve(family, "BLACKLIST")}
                  >
                    Block
                  </Button>
                  <Button
                    variant="secondary"
                    icon={Trash2}
                    className="min-h-11 px-2 rounded-xl text-red-700 dark:text-red-400"
                    disabled={savingId !== ""}
                    onClick={() => handleResolve(family, "DELETE")}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ))}
      <Pagination page={currentPage} pageSize={PAGE_SIZE} total={groups?.length || 0} onPageChange={setPage} />
    </ToolPage>
  );
}
