"use client";

import {
  DatabaseBackup, Download, FileSpreadsheet, FileText, FileUp, Flame, ListChecks, RotateCcw, Scissors, Settings2,
  ShieldAlert, Terminal, Trash2, UserCog, Users, Zap, type LucideIcon,
} from "lucide-react";
import MenuCard from "@/components/ui/MenuCard";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import { LEGACY_IMPORT_ENABLED } from "@/constants/features";
import { useBackNavigation } from "@/hooks/useBackNavigation";

type Tool = { title: string; description: string; icon: LucideIcon; route: string };

const TOOLS = "/admin/advanced-tools";

const SECTIONS: { title: string; tone: "green" | "amber" | "orange"; tools: Tool[] }[] = [
  {
    title: "Reports and settings",
    tone: "green",
    tools: [
      { title: "Excel builder", description: "Choose columns and style for an Excel report", icon: FileSpreadsheet, route: `${TOOLS}/excel-builder` },
      { title: "PDF reports", description: "Distribution log and master list", icon: FileText, route: "/admin/reports" },
      { title: "App settings", description: "Open or close check-in, token limit, announcement", icon: Settings2, route: `${TOOLS}/web-config` },
      { title: "Duplicate finder", description: "Families with the same Aadhaar, mobile or address", icon: Users, route: `${TOOLS}/find-duplicates` },
    ],
  },
  {
    title: "Correct data",
    tone: "amber",
    tools: [
      ...(LEGACY_IMPORT_ENABLED
        ? [{ title: "Excel import", description: "Create or sync families from old sheets", icon: FileUp, route: `${TOOLS}/excel-import` }]
        : []),
      { title: "Full backup", description: "Save all families to an Excel file", icon: Download, route: `${TOOLS}/export-data` },
      { title: "Restore backup", description: "Upload an export file to restore records", icon: DatabaseBackup, route: `${TOOLS}/restore-data` },
      { title: "Change one field", description: "For a single family", icon: UserCog, route: `${TOOLS}/direct-override` },
      { title: "Change many at once", description: "One field for selected or all families", icon: ListChecks, route: `${TOOLS}/bulk-override` },
      { title: "List editor", description: "Remove single members or history entries", icon: Scissors, route: `${TOOLS}/array-editor` },
      { title: "Reset daily queue", description: "Clear all waiting tokens of a date", icon: RotateCcw, route: `${TOOLS}/reset-queue` },
      { title: "Fix token counter", description: "When tokens get the wrong number", icon: Zap, route: `${TOOLS}/fix-counter` },
    ],
  },
  {
    title: "Danger zone",
    tone: "orange",
    tools: [
      { title: "Super operations", description: "Change or delete by several conditions", icon: Flame, route: `${TOOLS}/super-center` },
      { title: "Database console", description: "Run raw queries on the database", icon: Terminal, route: `${TOOLS}/db-access` },
      { title: "Delete many records", description: "Make a backup first", icon: Trash2, route: `${TOOLS}/bulk-delete` },
    ],
  },
];

export default function AdvancedToolsPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  if (isNavigating) return <NavigationLoader message="Opening Tool..." />;

  return (
    <div className="w-full">
      <PageHeader title="Advanced tools" subtitle="Super admin only" onBack={() => handleBack()} />
      <PageBody className="space-y-8">
        <Notice tone="warning" icon={ShieldAlert} title="These tools skip the normal checks">
          Changes are permanent and affect the live distribution.
        </Notice>
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">{section.title}</h2>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {section.tools.map(({ route, ...tool }) => (
                <MenuCard key={route} {...tool} tone={section.tone} onClick={() => handleBack(route)} />
              ))}
            </div>
          </section>
        ))}
      </PageBody>
    </div>
  );
}
