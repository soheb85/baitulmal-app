/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { connectDB } from "@/lib/mongoose";
import Beneficiary from "@/models/Beneficiary";
import mongoose from "mongoose";
import {
  APPROVED_AT_COLUMN,
  APPROVED_BY_COLUMN,
  CREATED_COLUMN,
  MEMBERS_COLUMN,
  PAST_CYCLES_COLUMN,
  PROBLEMS_COLUMN,
  REGISTERED_BY_COLUMN,
  YEARS_COLUMN,
} from "@/constants/backup";
import { getRationYear } from "@/lib/cycle";
import { logAction } from "@/lib/logger";
import { revalidatePath } from "next/cache";

// "2024, 2025" -> [2024, 2025]
function parseYears(cell: unknown): number[] {
  if (cell === "None") return [];
  const years = String(cell).split(",").map(Number);
  if (!years.every((y) => Number.isInteger(y) && y >= 2000)) throw new Error(`Cannot read "${YEARS_COLUMN}"`);
  return years;
}

function parseDate(row: any, column: string) {
  if (!row[column]) return null;
  const date = new Date(String(row[column]));
  if (isNaN(date.getTime())) throw new Error(`Cannot read "${column}"`);
  return date;
}

export async function restoreDatabaseFromExcel(rows: any[]) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();

  // Without these columns every new family would start again at 0 rations
  if (!rows?.length || rows.some((row) => row[YEARS_COLUMN] === undefined || row[PAST_CYCLES_COLUMN] === undefined)) {
    return {
      success: false,
      message: "This backup file is too old or incomplete: it does not contain the ration years. Nothing was restored.",
    };
  }

  let successCount = 0;
  let errorCount = 0;
  const errors: string[] = [];

  try {
    for (const row of rows) {
      try {
        if (!row["Aadhaar Number"] || !row["Mobile Number"]) continue;

        // Files made before 2026-12-31 lack some details
        const isComplete = row[MEMBERS_COLUMN] !== undefined;

        // 1. REVERSE PARSE FAMILY MEMBERS (older files only)
        const familyMembers: any[] = [];
        const familyStr = row["Detailed Family Members"];
        if (!isComplete && familyStr && familyStr !== "No Family Members") {
          const lines = familyStr.split('\n');
          for (const line of lines) {
            const parts = line.split('|').map((p: string) => p.trim());
            if (parts.length < 5) continue;

            // Example: "[1] Zain (SON, 12y)"
            const nameMatch = parts[0].match(/\]\s+(.*?)\s+\((.*),\s*(.*)y\)/);
            if (nameMatch) {
              const earningStr = parts[2].replace("Earning: ", "");
              const isEarning = earningStr.startsWith("Yes");
              const incomeMatch = earningStr.match(/\((.*?)\)/);

              const studyingStr = parts[3].replace("Studying: ", "");
              const isStudying = studyingStr.startsWith("Yes");
              const classMatch = studyingStr.match(/\((.*?)\)/);

              const notes = parts[4].replace("Notes: ", "");

              familyMembers.push({
                name: nameMatch[1],
                relation: nameMatch[2],
                age: nameMatch[3],
                maritalStatus: parts[1].replace("Marital: ", ""),
                isEarning: isEarning,
                monthlyIncome: isEarning && incomeMatch ? incomeMatch[1] : "0",
                isStudying: isStudying,
                classStandard: isStudying && classMatch ? classMatch[1] : "",
                memberNotes: notes !== 'N/A' ? notes : ""
              });
            }
          }
        }

        // 2. REVERSE PARSE HISTORY LOGS
        const historyLogs = [];
        const historyStr = row["Distribution History Logs"];
        if (historyStr && historyStr !== "No History") {
          const lines = historyStr.split('\n');
          for (const line of lines) {
            const parts = line.split('|').map((p: string) => p.trim());
            if (parts.length < 4) continue;

            const yearStr = parts[0].replace("Year: ", "");
            const tokenStr = parts[2].replace("Token: ", "");
            const dateStr = parts[3].replace("Date: ", "");

            historyLogs.push({
              year: parseInt(yearStr) || getRationYear(),
              status: "COLLECTED",
              tokenNumber: tokenStr !== "N/A" ? parseInt(tokenStr) : undefined,
              date: dateStr !== "N/A" ? new Date(dateStr) : new Date()
            });
          }
        }

        const distributedYears = parseYears(row[YEARS_COLUMN]);
        const createdAt = parseDate(row, CREATED_COLUMN);
        const pastCycles: any[] = JSON.parse(row[PAST_CYCLES_COLUMN]);

        // 3. MAP THE REST OF THE FIELDS
        const updateData = {
          fullName: row["Full Name"],
          aadharNumber: String(row["Aadhaar Number"]),
          mobileNumber: String(row["Mobile Number"]),
          gender: row["Gender"] === "MALE" ? "MALE" : "FEMALE",
          husbandStatus: row["Marital Status (Husband)"] !== "N/A" ? row["Marital Status (Husband)"] : "ALIVE",
          
          isEarning: row["Main Applicant Earning?"] === "YES",
          occupation: row["Occupation"] || "None",
          monthlyIncome: Number(row["Monthly Income"]) || 0,
          totalFamilyIncome: Number(row["Total Family Income"]) || 0,
          earningMembersCount: Number(row["Earning Members Count"]) || 0,

          aadharPincode: String(row["Aadhaar Pincode"] || ""),
          currentPincode: String(row["Current Pincode"] || ""),
          currentAddress: row["Current Address"] || "",
          area: row["Area"] || "",
          housingType: row["Housing Type"] || "OWN",
          rentAmount: Number(row["Rent Amount"]) || 0,

          sons: Number(row["Sons"]) || 0,
          daughters: Number(row["Daughters"]) || 0,
          otherDependents: Number(row["Other Dependents"]) || 0,

          distributionHistory: historyLogs,
          distributedYears,
          pastCycles,
          problems: row[PROBLEMS_COLUMN] !== "None" ? row[PROBLEMS_COLUMN].split(isComplete ? "\n" : ", ") : [],

          status: row["Account Status"] || "ACTIVE",
          isException: row["Is Exception Case?"] === "YES",
          rejectionReason: row["Rejection Reason"] || "",
          rejectionBy: row["Rejection By"] || "",
          comments: row["Admin Comments"] || "",
          referencedBy: row["Referred By"] || "",

          verificationCycle: {
            startDate: row["Cycle Start Date"] ? new Date(row["Cycle Start Date"]) : new Date(),
            endDate: row["Cycle End Date"] ? new Date(row["Cycle End Date"]) : undefined,
            isFullyVerified: row["Is Fully Verified?"] === "YES",
            extraYear: row["Extra Year Allowed?"] === "YES",
            extraYearBy: row["Extra Year Allowed By"] || ""
          },

          registerDateManual: row["Manual Registration Date"] ? new Date(row["Manual Registration Date"]) : undefined,
          // Without the date the family keeps the one it has, or gets today's
          ...(createdAt && { createdAt }),
          ...(isComplete && {
            approvedBy: row[APPROVED_BY_COLUMN] || "",
            approvedAt: parseDate(row, APPROVED_AT_COLUMN),
            createdBy: row[REGISTERED_BY_COLUMN] || "",
          }),
        };

        // 4. UPSERT (Update if System ID exists, otherwise Create)
        const sysId = row["System ID"];
        // Fallback if no System ID: try to match by Aadhaar, or just create
        const filter =
          sysId && mongoose.Types.ObjectId.isValid(sysId)
            ? { _id: sysId }
            : { aadharNumber: String(row["Aadhaar Number"]) };

        // A ration given after the backup was made must not be erased
        const existing: any = await Beneficiary.findOne(filter).select("distributedYears familyMembersDetail").lean();
        const backupYears = [...distributedYears, ...pastCycles.flatMap((p) => p.distributedYears)];
        if (existing?.distributedYears?.some((year: number) => !backupYears.includes(year))) {
          throw new Error("Not restored: this family has taken a ration that is not in the backup.");
        }

        // An older file has no school, occupation or "lives with family": keep what the app has
        const familyMembersDetail = isComplete
          ? JSON.parse(row[MEMBERS_COLUMN])
          : familyMembers.map((member) => ({
              ...existing?.familyMembersDetail?.find((m: any) => m.name === member.name && m.relation === member.relation),
              ...member,
            }));

        // Mongoose ignores createdAt without overwriteImmutable, and for an existing family also with upsert
        await Beneficiary.findOneAndUpdate(filter, { ...updateData, familyMembersDetail }, { upsert: !existing, setDefaultsOnInsert: true, overwriteImmutable: true });

        successCount++;
      } catch (err: any) {
        errorCount++;
        errors.push(`Row Error (${row["Full Name"] || "Unknown"}): ${err.message}`);
      }
    }

    await logAction("DATABASE_RESTORE", "SUPER_ADMIN", `Restored/Updated ${successCount} records from Excel Backup.`);
    revalidatePath("/");
    revalidatePath("/beneficiaries");

    return { success: true, successCount, errorCount, errors };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}