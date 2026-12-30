import AuditLog from "@/models/AuditLog";
import { readSession } from "@/lib/auth";
import { connectDB } from "./mongoose";

export async function logAction(action: string, beneficiaryName: string, details: string) {
  const session = await readSession();
  if (!session) return; // Don't log if not logged in

  await connectDB();
  await AuditLog.create({
    action,
    performedBy: session.name,
    beneficiaryName,
    details
  });
}