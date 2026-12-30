/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { reverificationDueFilter } from "@/lib/cycle";
import { getFamilyPage, type FamilySort } from "@/lib/familyList";
import { todayFilter } from "@/lib/queue";
import { matchesFamily } from "@/lib/searchQuery";
import { connectDB } from "@/lib/mongoose";
import Beneficiary from "@/models/Beneficiary";

// 1. Fetch Metadata for the Dropdowns
export async function getFilterMetadata() {
  if (!(await hasRole("ADMIN"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();
  try {
    const pincodesRaw = await Beneficiary.distinct("currentPincode");
    const areasRaw = await Beneficiary.distinct("area");
    const referencesRaw = await Beneficiary.distinct("referencedBy");

    return {
      success: true,
      data: {
        pincodes: pincodesRaw.filter(Boolean).sort(),
        areas: areasRaw.filter(Boolean).sort(),
        references: referencesRaw.filter(Boolean).sort(),
      }
    };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export type ExplorerFilters = {
  pincode: string;
  area: string;
  referencedBy: string;
  yearCount: string; // "0" to "2", or "3" for three and more
  gender: string;
  husbandStatus: string;
  isEarning: string;
  housingType: string;
  status: string;
  isException: string;
  hasProblems: string;
  todayStatus: string;
  cycle: string; // DUE or VALID
};

// 2. One page of families for the filters AND the typed text
export async function fetchFilteredBeneficiaries(
  filters: Partial<ExplorerFilters>,
  searchQuery: string,
  paging: { page: number; pageSize: number; sort?: FamilySort }
) {
  if (!(await hasRole("ADMIN"))) return { success: false as const, message: NOT_ALLOWED };
  await connectDB();
  try {
    const conditions: Record<string, unknown>[] = [];
    if (searchQuery?.trim()) conditions.push({ $or: matchesFamily(searchQuery) });

    const exact = {
      currentPincode: filters.pincode,
      area: filters.area,
      referencedBy: filters.referencedBy,
      gender: filters.gender,
      husbandStatus: filters.husbandStatus,
      housingType: filters.housingType,
      status: filters.status,
    };
    for (const [field, value] of Object.entries(exact)) if (value) conditions.push({ [field]: String(value) });

    if (filters.isEarning) conditions.push({ isEarning: filters.isEarning === "true" });
    // Older records may lack these two, which means "no"
    if (filters.isException) conditions.push({ isException: filters.isException === "true" ? true : { $ne: true } });
    if (filters.hasProblems) conditions.push({ "problems.0": { $exists: filters.hasProblems === "true" } });

    if (filters.yearCount) {
      const years = Number(filters.yearCount);
      if (years > 0) conditions.push({ [`distributedYears.${years - 1}`]: { $exists: true } });
      if (years < 3) conditions.push({ [`distributedYears.${years}`]: { $exists: false } });
    }

    if (filters.todayStatus === "CHECKED_IN" || filters.todayStatus === "COLLECTED") {
      conditions.push(todayFilter(filters.todayStatus));
    }
    if (filters.cycle === "DUE") conditions.push(reverificationDueFilter());
    if (filters.cycle === "VALID") conditions.push({ $nor: [reverificationDueFilter()] });

    const list = await getFamilyPage(conditions.length ? { $and: conditions } : {}, paging);
    return { success: true as const, ...list };
  } catch (error) {
    console.error("Smart Explorer error:", error);
    return { success: false as const, message: "Could not load the families. Please try again." };
  }
}
