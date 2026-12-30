/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { canUseExtraYear, getCycleEnd, getExtraYearEnd, needsReverification } from "@/lib/cycle";
import { getQueueDate, hasLiveToken } from "@/lib/queue";
import { hasRole, NOT_ALLOWED, readSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { connectDB } from "@/lib/mongoose";
import Beneficiary, { Counter } from "@/models/Beneficiary"; 
import { revalidatePath } from "next/cache";
import { logAction } from "@/lib/logger"; 
import Inventory from "@/models/Inventory";

// --- ACTION 1: Check-In (Verification Station) ---
export async function checkInBeneficiary(id: string, tempNote?: string) {
  if (!(await hasRole("USER"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();
  const now = new Date();
  const currentYear = now.getFullYear();
  
  const queueDateString = getQueueDate();

  try {
    const { isQueueOpen, maxDailyTokens } = await getSettings();
    if (!isQueueOpen) return { success: false, message: "Check-in is closed at the moment." };

    const person = await Beneficiary.findById(id);
    if (!person) return { success: false, message: "User not found" };

    // 1. Check if status is BLACKLISTED
    if (person.status === "BLACKLISTED") {
      return {
        success: false,
        message: `Blocked: ${person.rejectionReason || "This beneficiary is blacklisted."}`,
      };
    }

    // 2. Annual Check (Has this person already taken ration this Ramadan/Year?)
    if (person.distributedYears?.includes(currentYear)) {
      return {
        success: false,
        message: `Ration already provided for the year ${currentYear}.`,
      };
    }

    // 3. Cycle Check: dates over, or all rations of this verification taken
    if (needsReverification(person)) {
      return {
        success: false,
        message: "Verification Cycle Completed. Please perform full re-verification.",
      };
    }

    // 4. Queue Check: one token per day. An unserved token from an earlier day is replaced.
    if (hasLiveToken(person.todayStatus)) {
      return {
        success: false,
        message: `Already in Queue! Token #${person.todayStatus.tokenNumber}`,
      };
    }

    // 5. ATOMIC TOKEN GENERATION (Prevents Duplicate Tokens)
    const counterId = `tokens-${queueDateString}`;
    await Counter.updateOne({ _id: counterId }, { $setOnInsert: { seq: 0 } }, { upsert: true });
    // The limit is part of the filter, so two phones cannot both take the last token
    const counter = await Counter.findOneAndUpdate(
      { _id: counterId, ...(maxDailyTokens > 0 && { seq: { $lt: maxDailyTokens } }) },
      { $inc: { seq: 1 } },
      { new: true }
    );
    if (!counter) return { success: false, message: `Today's limit of ${maxDailyTokens} tokens is reached.` };

    const newTokenNumber = counter.seq;

    // 6. Update Status
    const oldToken = person.todayStatus?.status === "CHECKED_IN" ? person.todayStatus.tokenNumber : null;
    person.todayStatus = {
      date: now,
      queueDate: queueDateString,
      year: currentYear,
      status: "CHECKED_IN",
      tokenNumber: newTokenNumber,
      tempNote: tempNote,
    };

    await person.save();

    // 7. Safe Logging (Will not break check-in if logger fails)
    try {
        await logAction(
          "CHECK_IN",
          person.fullName,
          `Verified and issued Token #${newTokenNumber}${oldToken ? `, replacing unserved Token #${oldToken} from an earlier day` : ""}`
        );
    } catch (e) {
        console.error("Logger Failed for CHECK_IN:", e);
    }

    revalidatePath("/distribution/live-queue");
    revalidatePath("/distribution/check-in");

    return { success: true, message: `Checked In! Token #${newTokenNumber}` };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

// --- ACTION 2: Mark Distributed (Counter Station) ---
export async function markDistributed(id: string) {
  if (!(await hasRole("USER"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();

  try {
    const currentYear = new Date().getFullYear();
    const beneficiary = await Beneficiary.findById(id);
    if (!beneficiary) return { success: false, message: "Not found" };

    // Check and save in one database step, so two phones confirming the same family
    // cannot both succeed
    const tokenNumber = beneficiary.todayStatus?.tokenNumber;
    const given = await Beneficiary.findOneAndUpdate(
      {
        _id: id,
        "todayStatus.status": "CHECKED_IN",
        "todayStatus.tokenNumber": tokenNumber,
        distributedYears: { $ne: currentYear },
      },
      {
        $push: {
          distributionHistory: { date: new Date(), year: currentYear, status: "COLLECTED", tokenNumber },
          distributedYears: currentYear,
        },
        $set: { "todayStatus.status": "COLLECTED" }, // Removes them from Live Queue
      }
    );
    if (!given) {
      return { success: false, message: "Ration already given, or this family is not in the queue." };
    }

    // Safe Logging for Distribution
    try {
        // If this isn't saving to your DB, you MUST check your Log model enum
        await logAction(
          "DISTRIBUTION",
          beneficiary.fullName,
          `Ration kit handed over for year ${currentYear}`
        );
    } catch (e) {
        console.error("Logger Failed for DISTRIBUTION:", e);
    }

    await Inventory.findOneAndUpdate(
        { type: "RATION_KIT", count: { $gt: 0 } },
        { $inc: { count: -1 } }
    );

    revalidatePath("/");
    revalidatePath("/distribution/live-queue");
    revalidatePath("/distribution/check-in");

    return { success: true, message: "Ration Distributed Successfully!" };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

// --- ACTION 3: Get Live Queue & Stats ---
export async function getLiveQueue() {
  if (!(await hasRole("USER"))) return { queue: [], distributedToday: 0 };
  await connectDB();

  const todayQueue = getQueueDate();
  // 1. Get the Live Queue (Only people who are CHECKED_IN)
  const queue = await Beneficiary.find({
    "todayStatus.status": "CHECKED_IN",
    "todayStatus.queueDate": todayQueue
  })
  .sort({ "todayStatus.tokenNumber": 1 })
  .lean();

  // 2. Calculate "Distributed Today" count
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const distributedToday = await Beneficiary.countDocuments({
    "todayStatus.status": "COLLECTED",
    "todayStatus.date": { $gte: todayStart }
  });

  // 3. Return BOTH the queue and the count
  return {
    queue: JSON.parse(JSON.stringify(queue)),
    distributedToday
  };
}

// --- ACTION 4: Renew Cycle ---
export async function renewVerificationCycle(id: string) {
  if (!(await hasRole("USER"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();

  try {
    const person = await Beneficiary.findById(id);
    if (!person) return { success: false, message: "User not found" };

    const now = new Date();
    const newExpiry = getCycleEnd(now);

    // 1. Keep the old cycle
    if (person.verificationCycle) {
      person.pastCycles.push({
        startDate: person.verificationCycle.startDate,
        endDate: person.verificationCycle.endDate,
        distributedYears: [...person.distributedYears], // Clone the old array safely
      });
    }

    // 2. Start the new one
    person.distributedYears = []; // This resets the UI progress bar back to 0

    // 3. Set the new active cycle
    person.verificationCycle = {
      startDate: now,
      endDate: newExpiry,
      isFullyVerified: true,
    };

    const timestamp = now.toLocaleDateString("en-IN");
    person.comments = `[System: Cycle Renewed ${timestamp}] ${person.comments || ""}`;

    await person.save();

    try {
        await logAction(
          "RE_VERIFY",
          person.fullName,
          `3-Year cycle renewed. Previous cycle safely archived. New expiry: ${newExpiry.toLocaleDateString("en-IN")}`
        );
    } catch(e) {
        console.error("Logger Failed for RE_VERIFY:", e);
    }

    revalidatePath("/distribution/check-in");
    revalidatePath(`/beneficiaries/${id}`);
    revalidatePath("/admin/master-search"); // Refresh the master search UI too

    return { success: true, message: "Cycle renewed safely! Old record archived." };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

// --- ACTION 5: Allow One More Year (Super Admin) ---
export async function allowExtraYear(id: string) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();

  try {
    const session = await readSession();
    const person = await Beneficiary.findById(id);
    if (!person) return { success: false, message: "User not found" };
    if (!person.verificationCycle?.endDate) {
      return { success: false, message: "This family has no verification cycle." };
    }
    if (person.verificationCycle.extraYear) {
      return { success: false, message: "One more year is already allowed. Please re-verify after that." };
    }

    if (!canUseExtraYear(person)) {
      return { success: false, message: "This family has already taken more than 3 rations. Please re-verify." };
    }

    const newEnd = getExtraYearEnd(person.verificationCycle.endDate);
    if (newEnd < new Date()) {
      return { success: false, message: "This cycle ended more than a year ago. Please re-verify the family." };
    }

    // The filter stops two clicks from adding two years
    const updated = await Beneficiary.findOneAndUpdate(
      { _id: id, "verificationCycle.extraYear": { $ne: true } },
      {
        $set: {
          "verificationCycle.extraYear": true,
          "verificationCycle.extraYearBy": session?.name || "",
          "verificationCycle.endDate": newEnd,
        },
      }
    );
    if (!updated) return { success: false, message: "One more year is already allowed." };

    await logAction(
      "EXTRA_YEAR",
      person.fullName,
      `One more year allowed without re-verification. New expiry: ${newEnd.toLocaleDateString("en-IN")}`
    );

    revalidatePath("/distribution/check-in");
    revalidatePath(`/beneficiaries/${id}`);

    return { success: true, message: "One more year allowed." };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}
