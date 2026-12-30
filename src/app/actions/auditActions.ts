"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { connectDB } from "@/lib/mongoose";
import { getPageCount, readPaging } from "@/lib/pagination";
import { hasEveryWord } from "@/lib/searchQuery";
import AuditLog from "@/models/AuditLog";

export type AuditEntry = {
  _id: string;
  action: string;
  performedBy: string;
  beneficiaryName?: string;
  details?: string;
  timestamp: string;
};

// One page of the log, newest first, with the actions that occur in it
export async function getAuditLogs(request: { page: number; pageSize: number; action?: string; search?: string }) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false as const, message: NOT_ALLOWED };
  await connectDB();

  try {
    const filter: Record<string, unknown> = {};
    if (request.action) filter.action = String(request.action);
    const search = String(request.search ?? "").trim().slice(0, 100);
    if (search) filter.$or = ["performedBy", "beneficiaryName", "details"].map((field) => hasEveryWord(field, search));

    const { page: wanted, pageSize } = readPaging(request.page, request.pageSize);
    const [total, actions] = await Promise.all([AuditLog.countDocuments(filter), AuditLog.distinct("action")]);
    const page = Math.min(wanted, getPageCount(total, pageSize));
    const rows = await AuditLog.find(filter)
      .sort({ timestamp: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean();

    return {
      success: true as const,
      rows: JSON.parse(JSON.stringify(rows)) as AuditEntry[],
      actions: (actions as string[]).sort(),
      total,
      page,
    };
  } catch (error) {
    console.error("Audit log error:", error);
    return { success: false as const, message: "Could not load the audit log. Please try again." };
  }
}
