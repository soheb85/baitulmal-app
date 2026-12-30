/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { hasRole, NOT_ALLOWED } from "@/lib/auth";
import { connectDB } from "@/lib/mongoose";
import WebConfig from "@/models/WebConfig";
import { logAction } from "@/lib/logger";
import { revalidatePath } from "next/cache";

// 1. Get Config (Auto-creates if missing)
export async function getWebConfig() {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();
  try {
    let config = await WebConfig.findById("GLOBAL_CONFIG").lean();
    
    // Auto-initialize the singleton document if it doesn't exist
    if (!config) {
      const newConfig = await WebConfig.create({ _id: "GLOBAL_CONFIG" });
      config = newConfig.toObject();
    }
    
    return { success: true, data: JSON.parse(JSON.stringify(config)) };
  } catch (error: any) {
    console.error("Failed to get config:", error);
    return { success: false, message: error.message };
  }
}

// 2. Update Config. The first save also switches the settings on.
export async function updateWebConfig(updates: any) {
  if (!(await hasRole("SUPER_ADMIN"))) return { success: false, message: NOT_ALLOWED };
  await connectDB();
  try {
    const limit = Number(updates.maxDailyTokens);
    if (!Number.isInteger(limit) || limit < 0) {
      return { success: false, message: "The token limit must be a whole number, or 0 for no limit." };
    }

    const settings = {
      isQueueOpen: Boolean(updates.isQueueOpen),
      maxDailyTokens: limit,
      maintenanceMode: Boolean(updates.maintenanceMode),
      systemAnnouncement: String(updates.systemAnnouncement ?? "").trim().slice(0, 500),
      allowNewRegistrations: Boolean(updates.allowNewRegistrations),
      isActive: true,
    };
    const updated = await WebConfig.findByIdAndUpdate(
      "GLOBAL_CONFIG",
      { $set: settings },
      { new: true, runValidators: true, upsert: true }
    ).lean();

    await logAction(
      "UPDATE_WEB_CONFIG",
      "SUPER_ADMIN",
      `Check-in ${settings.isQueueOpen ? "open" : "closed"}, token limit ${limit || "none"}, registrations ${
        settings.allowNewRegistrations ? "open" : "closed"
      }, maintenance ${settings.maintenanceMode ? "on" : "off"}`
    );

    // Revalidate everything since these are global settings
    revalidatePath("/", "layout");

    return { success: true, data: JSON.parse(JSON.stringify(updated)) };
  } catch (error: any) {
    console.error("Failed to update config:", error);
    return { success: false, message: error.message };
  }
}
