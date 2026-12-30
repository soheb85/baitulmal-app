"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { deleteBeneficiary } from "@/app/actions/deleteBeneficiary";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import IconButton from "@/components/ui/IconButton";

// Edit and delete, in the header of the profile. The server also checks who may delete.
export default function BeneficiaryActions({ id, canDelete }: { id: string; canDelete: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpening, startTransition] = useTransition();
  const busy = isDeleting || isOpening;

  const handleEdit = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("edit", "true");
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  };

  const handleDelete = async () => {
    const confirmed = await askConfirm(
      "Are you sure you want to PERMANENTLY DELETE this beneficiary? This cannot be undone.",
      { confirmLabel: "Yes, delete", danger: true }
    );
    if (!confirmed) return;

    setIsDeleting(true);
    const result = await deleteBeneficiary(id);
    if (result.success) {
      showMessage("Beneficiary deleted.", "success");
      router.push("/beneficiaries");
      router.refresh();
    } else {
      showMessage(result.message);
      setIsDeleting(false);
    }
  };

  return (
    <>
      <IconButton
        icon={isOpening ? Loader2 : Pencil}
        label="Edit details"
        disabled={busy}
        onClick={handleEdit}
        className={isOpening ? "[&>svg]:animate-spin" : ""}
      />
      {canDelete && (
        <IconButton
          icon={isDeleting ? Loader2 : Trash2}
          label="Delete family"
          disabled={busy}
          onClick={handleDelete}
          className={`text-red-600 dark:text-red-400 ${isDeleting ? "[&>svg]:animate-spin" : ""}`}
        />
      )}
    </>
  );
}
