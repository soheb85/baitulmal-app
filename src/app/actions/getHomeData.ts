"use server";

import { readSession } from "@/lib/auth";
import { getRationYear, reverificationDueFilter } from "@/lib/cycle";
import { connectDB } from "@/lib/mongoose";
import { todayFilter } from "@/lib/queue";
import Beneficiary from "@/models/Beneficiary";
import DailyChallan from "@/models/DailyChallan";
import Inventory from "@/models/Inventory";
import User from "@/models/User";

const CHART_YEARS = 6;

// Everything the home page shows. null for visitors who are not logged in.
export async function getHomeData() {
  const session = await readSession();
  if (!session) return null;
  await connectDB();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const thisYear = getRationYear();

  const [total, blocked, newToday, givenToday, waiting, due, byYear, byRations, inventory, pendingUsers, pendingChallans] = await Promise.all([
    Beneficiary.countDocuments(),
    Beneficiary.countDocuments({ status: "BLACKLISTED" }),
    Beneficiary.countDocuments({ createdAt: { $gte: startOfDay } }),
    Beneficiary.countDocuments({ "todayStatus.status": "COLLECTED", "todayStatus.date": { $gte: startOfDay } }),
    Beneficiary.countDocuments(todayFilter("CHECKED_IN")),
    Beneficiary.countDocuments({ $and: [{ status: { $ne: "BLACKLISTED" } }, reverificationDueFilter()] }),
    Beneficiary.aggregate<{ _id: number; count: number }>([
      { $unwind: "$distributionHistory" },
      { $group: { _id: "$distributionHistory.year", count: { $sum: 1 } } },
    ]),
    Beneficiary.aggregate<{ _id: number; count: number }>([
      { $match: { status: "ACTIVE" } },
      { $group: { _id: { $min: [{ $size: { $ifNull: ["$distributedYears", []] } }, 3] }, count: { $sum: 1 } } },
    ]),
    Inventory.findOne({ type: "RATION_KIT" }).select("count").lean<{ count: number }>(),
    session.role === "SUPER_ADMIN" ? User.countDocuments({ isApproved: false }) : 0,
    session.canApproveCollection ? DailyChallan.countDocuments({ status: "PENDING" }) : 0,
  ]);

  const countOf = (rows: { _id: number; count: number }[], key: number) => rows.find((row) => row._id === key)?.count ?? 0;

  return {
    total,
    blocked,
    newToday,
    givenToday,
    waiting,
    due,
    stock: inventory?.count ?? 0,
    rationsAllTime: byYear.reduce((sum, row) => sum + row.count, 0),
    rationsByYear: Array.from({ length: CHART_YEARS }, (_, i) => {
      const year = thisYear - CHART_YEARS + 1 + i;
      return { year, count: countOf(byYear, year) };
    }),
    // Active families by rations taken in this cycle: 0, 1, 2, and 3 or more
    familiesByRations: [0, 1, 2, 3].map((rations) => countOf(byRations, rations)),
    pendingUsers,
    pendingChallans,
  };
}
