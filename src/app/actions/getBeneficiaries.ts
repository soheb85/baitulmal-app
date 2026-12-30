"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { reverificationDueFilter } from "@/lib/cycle";
import { getFamilyPage, type FamilySort } from "@/lib/familyList";
import { connectDB } from "@/lib/mongoose";
import { todayFilter } from "@/lib/queue";
import { matchesFamily } from "@/lib/searchQuery";
import Beneficiary from "@/models/Beneficiary";

export type FamilyFilter = "ALL" | "ACTIVE" | "BLACKLISTED" | "IN_QUEUE" | "DUE";

// One page of families, and how many match each filter for the same search
export async function getBeneficiaries(request: {
  page: number;
  pageSize: number;
  search?: string;
  filter?: FamilyFilter;
  sort?: FamilySort;
}) {
  if (!(await hasRole("USER"))) return { success: false as const, message: NOT_ALLOWED };
  await connectDB();

  try {
    const search = String(request.search ?? "").trim();
    const matching = search ? { $or: matchesFamily(search) } : {};
    const filters: Record<FamilyFilter, Record<string, unknown>> = {
      ALL: matching,
      ACTIVE: { ...matching, status: "ACTIVE" },
      BLACKLISTED: { ...matching, status: "BLACKLISTED" },
      IN_QUEUE: { ...matching, ...todayFilter("CHECKED_IN") },
      DUE: { $and: [matching, { status: { $ne: "BLACKLISTED" } }, reverificationDueFilter()] },
    };

    const names = Object.keys(filters) as FamilyFilter[];
    const [list, ...counts] = await Promise.all([
      getFamilyPage(filters[request.filter ?? "ALL"] ?? filters.ALL, request),
      ...names.map((name) => Beneficiary.countDocuments(filters[name])),
    ]);

    return {
      success: true as const,
      ...list,
      counts: Object.fromEntries(names.map((name, i) => [name, counts[i]])) as Record<FamilyFilter, number>,
    };
  } catch (error) {
    console.error("Family list error:", error);
    return { success: false as const, message: "Could not load the families. Please try again." };
  }
}
