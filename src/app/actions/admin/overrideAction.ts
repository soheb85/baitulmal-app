/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { getCycleEnd } from "@/lib/cycle";
import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { escapeRegex } from "@/lib/searchQuery";
import { connectDB } from "@/lib/mongoose";
import Beneficiary from "@/models/Beneficiary";
import { revalidatePath } from "next/cache";
import { logAction } from "@/lib/logger";

// 1. Search specifically for the override tool
export async function searchForOverride(query: string) {
  if (!(await hasRole("SUPER_ADMIN"))) return [];
  await connectDB();
  if (!query) return [];

  const regex = new RegExp(escapeRegex(query.trim()), "i");
  const results = await Beneficiary.find({
    $or: [
      { fullName: regex },
      { mobileNumber: regex },
      { aadharNumber: regex }
    ]
  }).limit(10).lean();

  return JSON.parse(JSON.stringify(results));
}

// 2. Override a specific field directly in the database
export async function overrideField(id: string, fieldPath: string, newValue: any) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();

  try {
    const person = await Beneficiary.findById(id);
    if (!person) return { success: false, message: "Beneficiary not found" };

    // Create the update object
    const updateObj: any = { [fieldPath]: newValue };

    // A new start date also moves the end date
    if (fieldPath === "verificationCycle.startDate" && newValue) {
      updateObj["verificationCycle.endDate"] = getCycleEnd(newValue);
      updateObj["verificationCycle.extraYear"] = false;
    }

    // $set forces the update, runValidators: false allows bypassing standard rules for Super Admins
    await Beneficiary.findByIdAndUpdate(
      id, 
      { $set: updateObj }, 
      { new: true, runValidators: false }
    );

    // Dynamic log message based on if we auto-calculated the cycle
    const logMsg = fieldPath === "verificationCycle.startDate" 
      ? `Force updated Cycle Start to [${newValue}] and auto-set End Date to [${updateObj["verificationCycle.endDate"].toISOString().split('T')[0]}]`
      : `Force updated field [${fieldPath}] to [${newValue}]`;

    await logAction("SUPER_ADMIN_OVERRIDE", person.fullName, logMsg);

    // Refresh everything
    revalidatePath("/");
    revalidatePath("/beneficiaries");
    revalidatePath("/admin/advanced-tools");
    revalidatePath(`/beneficiaries/${id}`);

    // Return the updated person so the UI can refresh instantly
    const updatedPerson = await Beneficiary.findById(id).lean();
    return { success: true, data: JSON.parse(JSON.stringify(updatedPerson)) };

  } catch (error: any) {
    return { success: false, message: error.message };
  }
}