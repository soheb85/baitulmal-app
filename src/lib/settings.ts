import { cache } from "react";
import { connectDB } from "@/lib/mongoose";
import WebConfig from "@/models/WebConfig";

const DEFAULTS = {
  isQueueOpen: true,
  maxDailyTokens: 0, // 0 = no limit
  maintenanceMode: false,
  systemAnnouncement: "",
  allowNewRegistrations: true,
};

// The settings that apply right now. Before 2026-12-30 they were saved but never used, so
// old values count only after a super admin has saved the settings page once (isActive).
export const getSettings = cache(async () => {
  await connectDB();
  const saved = await WebConfig.findById("GLOBAL_CONFIG").lean();
  return saved?.isActive ? { ...DEFAULTS, ...saved } : DEFAULTS;
});
