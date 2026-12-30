/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { revalidatePath } from "next/cache";
import { LEGACY_IMPORT_CLOSED, LEGACY_IMPORT_ENABLED } from "@/constants/features";
import { hasRole, NOT_ALLOWED, readSession } from "@/lib/auth";
import { toFamily, toText, type ImportRow } from "@/lib/importRow";
import { logAction } from "@/lib/logger";
import { connectDB } from "@/lib/mongoose";
import Beneficiary from "@/models/Beneficiary";

// Creates a family for each row. Families that are already in the app are left alone.
export async function bulkImportBeneficiaries(rows: ImportRow[], fileName: string) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  if (!LEGACY_IMPORT_ENABLED) return { success: false, message: LEGACY_IMPORT_CLOSED };

  let successCount = 0;
  let skipCount = 0;
  let failedCount = 0;
  const problems: string[] = [];

  try {
    await connectDB();
    const session = await readSession();

    for (const row of rows) {
      const label = `Row ${row.rowNumber}, ${toText(row.name) || "no name"}`;
      try {
        const family = toFamily(row);
        const existing = await Beneficiary.findOne({
          $or: [{ aadharNumber: family.aadharNumber }, { mobileNumber: family.mobileNumber }],
        }).select("aadharNumber").lean();

        if (existing) {
          skipCount++;
          const number = existing.aadharNumber === family.aadharNumber ? "Aadhaar" : "mobile";
          problems.push(`${label}: skipped, this ${number} number is already registered.`);
          continue;
        }

        const now = new Date();
        await Beneficiary.create({
          ...family,
          status: "ACTIVE",
          isException: true, // The old sheets include families from outside the allowed pincodes
          createdBy: session?.name,
          verificationCycle: { startDate: now, isFullyVerified: true }, // The model adds the end date
        });
        successCount++;
      } catch (error: any) {
        failedCount++;
        problems.push(`${label}: not imported. ${error.message}.`);
      }
    }

    await logAction("BULK_IMPORT", "Many families", `Imported ${successCount} from file: ${fileName}`);
    revalidatePath("/");
    revalidatePath("/beneficiaries");
    return { success: true, successCount, skipCount, failedCount, problems };
  } catch (error: any) {
    console.error("Excel import error:", error);
    return { success: false, message: error.message };
  }
}
