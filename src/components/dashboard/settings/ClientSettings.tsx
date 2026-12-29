"use client";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { PreferenceSections } from "@/components/dashboard/settings/PreferenceSections";
import { SettingsSaveBar } from "@/components/dashboard/settings/SettingsSaveBar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SETTINGS_COPY as COPY } from "@/constants/settings";
import { useSettingsForm } from "@/hooks/settings/useSettingsForm";

/** The settings of someone from a client: the look, notifications, and date and time. */
export function ClientSettings() {
  const form = useSettingsForm();
  return (
    <DashboardPageShell className="wt-detail-page">
      <div className="w-full max-w-3xl space-y-4">
        <PageHero title={COPY.title} description={COPY.descriptionClient} />
        <PreferenceSections client draft={form.draft} saved={form.preferences} disabled={form.isLoading} onChange={form.setSetting} />
        <SettingsSaveBar dirty={form.dirty} saving={form.isSaving} onSave={() => void form.save()} onDiscard={form.discard} />
      </div>
    </DashboardPageShell>
  );
}
