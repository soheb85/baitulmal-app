"use client";

import { useEffect, useState } from "react";
import { Info, Save } from "lucide-react";
import { getWebConfig, updateWebConfig } from "@/app/actions/admin/webConfigActions";
import ToolPage from "@/components/admin/ToolPage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { SwitchField, TextAreaField } from "@/components/ui/Field";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Notice from "@/components/ui/Notice";
import TextField from "@/components/ui/TextField";

type Settings = {
  isQueueOpen: boolean;
  maxDailyTokens: number | string;
  maintenanceMode: boolean;
  systemAnnouncement: string;
  allowNewRegistrations: boolean;
  isActive?: boolean;
};

// The lines of the question before the first save, or when the app gets closed
const describe = (settings: Settings) =>
  [
    settings.isQueueOpen ? "Check-in: open" : "Check-in: CLOSED",
    `Tokens per day: ${Number(settings.maxDailyTokens) || "no limit"}`,
    settings.allowNewRegistrations ? "New registrations: open" : "New registrations: closed for volunteers",
    settings.maintenanceMode ? "Maintenance mode: ON, everyone else is locked out" : "Maintenance mode: off",
  ].join("\n");

export default function WebConfigPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getWebConfig().then((result) => {
      if (result.success) setSettings(result.data);
      else setError(result.message || "The settings could not be loaded.");
    });
  }, []);

  const set = (change: Partial<Settings>) => setSettings((old) => old && { ...old, ...change });

  const handleSave = async () => {
    if (!settings) return;
    const needsQuestion = !settings.isActive || settings.maintenanceMode || !settings.isQueueOpen;
    if (needsQuestion && !(await askConfirm(`These settings apply to everyone at once:\n\n${describe(settings)}`, { confirmLabel: "Save" }))) return;
    setSaving(true);
    const result = await updateWebConfig(settings);
    setSaving(false);
    if (!result.success) return showMessage(result.message);
    setSettings(result.data);
    showMessage("Settings saved.", "success");
  };

  return (
    <ToolPage
      title="App settings"
      subtitle="For everyone who uses the app"
      bottomBar={settings && <Button icon={Save} loading={saving} onClick={handleSave}>Save settings</Button>}
    >
      {error && <Notice tone="danger" icon={Info} title={error} />}
      {!settings && !error && <ListSkeleton />}
      {settings && (
        <>
          {!settings.isActive && (
            <Notice tone="warning" icon={Info} title="These settings are not in use yet">
              Until now the app saved them but ignored them. Check every value: they start to work when you save.
            </Notice>
          )}
          <Card title="Distribution" className="space-y-4">
            <SwitchField
              label="Check-in open"
              description="Switch off to stop new tokens. Families already in the queue can still be served."
              checked={settings.isQueueOpen}
              onChange={(isQueueOpen) => set({ isQueueOpen })}
            />
            <TextField
              label="Tokens per day (0 = no limit)"
              inputMode="numeric"
              value={settings.maxDailyTokens}
              onChange={(e) => set({ maxDailyTokens: e.target.value.replace(/\D/g, "").slice(0, 5) })}
            />
          </Card>
          <Card title="Families">
            <SwitchField
              label="New registrations open"
              description="Switch off to stop volunteers from adding families. Admins still can."
              checked={settings.allowNewRegistrations}
              onChange={(allowNewRegistrations) => set({ allowNewRegistrations })}
            />
          </Card>
          <Card title="Whole app" className="space-y-4">
            <TextAreaField
              label="Announcement on the home page"
              placeholder="Leave empty for none"
              maxLength={500}
              value={settings.systemAnnouncement}
              onChange={(systemAnnouncement) => set({ systemAnnouncement })}
            />
            <SwitchField
              label="Maintenance mode"
              description="Locks out everyone except super admins."
              checked={settings.maintenanceMode}
              onChange={(maintenanceMode) => set({ maintenanceMode })}
            />
          </Card>
        </>
      )}
    </ToolPage>
  );
}
