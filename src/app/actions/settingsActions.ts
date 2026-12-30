"use server";

import { readSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

// What the screens need to know about the settings. Public: the closed screen and the
// dashboard are shown without a login. The server actions enforce the settings themselves.
export async function getAppStatus() {
  const [settings, session] = await Promise.all([getSettings(), readSession()]);
  return {
    maintenance: settings.maintenanceMode,
    closed: settings.maintenanceMode && session?.role !== "SUPER_ADMIN",
    announcement: session ? settings.systemAnnouncement : "",
    queueOpen: settings.isQueueOpen,
  };
}
