/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { getFamilyPage } from "@/lib/familyList";
import { hasEveryWord, matchesFamily } from "@/lib/searchQuery";
import { hasLiveToken } from "@/lib/queue";
import { connectDB } from "@/lib/mongoose";
import Beneficiary from "@/models/Beneficiary";
import { isValidObjectId } from "mongoose";

export async function searchBeneficiary(query: string) {
  if (!(await hasRole("USER"))) return { success: false, message: NOT_ALLOWED };

  await connectDB();

  try {
    if (!query)
      return { success: false, message: "Please enter a valid number or ID." };

    const cleanQuery = query.trim().replace(/[\s-]/g, "");
    let beneficiary;

    // 1️⃣ QR Scan (Mongo ID)
    if (isValidObjectId(cleanQuery)) {
      beneficiary = await Beneficiary.findById(cleanQuery).lean();
    }
    // 2️⃣ Mobile / Aadhaar
    else {
      beneficiary = await Beneficiary.findOne({
        $or: [
          { aadharNumber: cleanQuery },
          { mobileNumber: cleanQuery },
          { mobileNumber: { $regex: "^" + cleanQuery, $options: "i" } },
          { aadharNumber: { $regex: "^" + cleanQuery, $options: "i" } },
        ],
      }).lean();
    }

    if (!beneficiary) {
      return {
        success: false,
        message: "No record found. Please register first.",
      };
    }

    // --- Use actual todayStatus stored in DB, unless its token has expired ---
    const saved = beneficiary.todayStatus;
    const expired = saved?.status === "CHECKED_IN" && !hasLiveToken(saved);
    const todayStatus = (!expired && saved) || {
      status: "NOT_CHECKED_IN",
      tokenNumber: null,
      date: null,
    };

    // --- Serialization ---
    const serializedData = {
      ...beneficiary,

      _id: beneficiary._id.toString(),

      createdAt: beneficiary.createdAt
        ? new Date(beneficiary.createdAt).toISOString()
        : null,

      updatedAt: beneficiary.updatedAt
        ? new Date(beneficiary.updatedAt).toISOString()
        : null,

      todayStatus: {
        status: todayStatus.status || "NOT_CHECKED_IN",
        tokenNumber: todayStatus.tokenNumber || null,
        date: todayStatus.date
          ? new Date(todayStatus.date).toISOString()
          : null
      },

      verificationCycle: beneficiary.verificationCycle
        ? {
            ...beneficiary.verificationCycle,
            startDate: beneficiary.verificationCycle.startDate
              ? new Date(beneficiary.verificationCycle.startDate).toISOString()
              : null,
            endDate: beneficiary.verificationCycle.endDate
              ? new Date(beneficiary.verificationCycle.endDate).toISOString()
              : null,
          }
        : null,

      distributionHistory:
        beneficiary.distributionHistory?.map((h: any) => ({
          ...h,
          date: h.date ? new Date(h.date).toISOString() : null,
          _id: h._id ? h._id.toString() : undefined,
        })) || [],

      familyMembersDetail: Array.isArray(beneficiary.familyMembersDetail)
        ? beneficiary.familyMembersDetail.map((m: any) => ({
            ...m,
            _id: m._id ? m._id.toString() : undefined,
          }))
        : [],
    };

    return { success: true, data: serializedData };
  } catch (error: any) {
    console.error("Search Error:", error);
    return { success: false, message: "Server error: " + error.message };
  }
}

// Master search: several families can match, so the user picks one from the list.
// Finds names, notes, and parts of a mobile or Aadhaar number.
export async function searchFamilies(query: string, page = 1) {
  if (!(await hasRole("USER"))) return { success: false as const, message: NOT_ALLOWED };
  if (typeof query !== "string" || query.trim().length < 2) {
    return { success: true as const, rows: [], total: 0, page: 1, pageSize: 10 };
  }

  await connectDB();
  try {
    const text = query.trim().slice(0, 100);
    const filter = { $or: [...matchesFamily(text), hasEveryWord("comments", text)] };
    return { success: true as const, ...(await getFamilyPage(filter, { page, pageSize: 10, sort: "NAME" })) };
  } catch (error) {
    console.error("Family search error:", error);
    return { success: false as const, message: "Search failed. Please try again." };
  }
}
