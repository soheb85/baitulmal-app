"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { connectDB } from "@/lib/mongoose";
import Inventory from "@/models/Inventory";
import { revalidatePath } from "next/cache";
import { logAction } from "@/lib/logger"; // Use existing audit log

export async function getStock() {
  if (!(await hasRole("USER"))) return 0;
  await connectDB();
  const item = await Inventory.findOne({ type: "RATION_KIT" });
  return item ? item.count : 0;
}

export async function updateStock(newCount: number, username: string) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  try {
    await connectDB();
    await Inventory.findOneAndUpdate(
      { type: "RATION_KIT" },
      { count: newCount, lastUpdatedBy: username },
      { upsert: true, new: true }
    );
    
    // Log it
    await logAction("STOCK_UPDATE", username, `Updated stock to ${newCount}`);
    
    revalidatePath("/admin/inventory");
    return { success: true, message: "Stock updated" };
  } catch {
    return { success: false, message: "Failed to update stock" };
  }
}