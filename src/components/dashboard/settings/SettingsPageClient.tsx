"use client";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { CompanionPicker } from "@/components/mascot/CompanionPicker";
import { SETTINGS_COPY as COPY } from "@/constants/settings";
import { PULSE_ENABLED } from "@/constants/pulseFeature";
import type { SettingsSectionId } from "@/constants/settingsNavigation";
import { useAuth } from "@/context/AuthContext";
import { useGoogleAccount } from "@/hooks/integrations/useGoogleAccount";
import { useGoogleChatStatus } from "@/hooks/integrations/useGoogleChatStatus";
import { useSettingsForm } from "@/hooks/settings/useSettingsForm";
import { usePetEnabled } from "@/lib/petPreference";
import { isClientAccount } from "@/utils/clientAccount";
import { normalizeRoles } from "@/utils/roles";
import { CelebrationPrivacySection } from "./CelebrationPrivacySection";
import { ClientSettings } from "./ClientSettings";
import { GoogleAccountSection } from "./GoogleAccountSection";
import { GoogleChatSettingsSection } from "./GoogleChatSettingsSection";
import { PreferenceSections } from "./PreferenceSections";
import { PulseScoreSettingsSection } from "./PulseScoreSettingsSection";
import { SeasonalThemeSettingsSection } from "./SeasonalThemeSettingsSection";
import { SettingToggle } from "./SettingRow";
import { SettingsNavigation } from "./SettingsNavigation";
import { SettingsSaveBar } from "./SettingsSaveBar";
import { TimelogTaskSettings } from "./TimelogTaskSettings";

export function SettingsPageClient() {
  const { user } = useAuth();
  return isClientAccount(user?.roles) ? <ClientSettings /> : <StaffSettings />;
}

function StaffSettings() {
  const { user } = useAuth();
  const form = useSettingsForm();
  const [petEnabled, setPetEnabled] = usePetEnabled();
  const googleAvailable = Boolean(useGoogleAccount().data?.available);
  const chatEnabled = Boolean(useGoogleChatStatus().data?.enabled);
  const roles = normalizeRoles(user?.roles ?? []);
  const isAdmin = roles.includes("ROLE_ADMIN");
  const isHrOrAdmin = isAdmin || roles.includes("ROLE_HR");

  const hidden = new Set<SettingsSectionId>();
  if (!googleAvailable) hidden.add("google");
  if (!chatEnabled) hidden.add("chat");
  if (!isAdmin) hidden.add("timelog-tasks");
  if (!isHrOrAdmin) hidden.add("seasonal").add("scoring");

  return (
    <DashboardPageShell className="wt-detail-page">
      <OnboardingGate>
        <div className="w-full max-w-5xl space-y-4">
          <PageHero title={COPY.title} description={COPY.description} />
          <div className="wt-settings-workspace">
            <SettingsNavigation hidden={hidden} />
            <div className="min-w-0 space-y-4">
              <PreferenceSections draft={form.draft} saved={form.preferences} disabled={form.isLoading} onChange={form.setSetting} />
              {/* The picker draws its own card; here it is a row group of this pane. */}
              <div className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1 [&>section]:rounded-none [&>section]:border-0 [&>section]:border-t [&>section]:p-4">
                <SettingToggle {...COPY.companion} checked={petEnabled} onChange={setPetEnabled} />
                <CompanionPicker />
              </div>
              <GoogleChatSettingsSection />
              <GoogleAccountSection />
              <CelebrationPrivacySection />
              {isAdmin ? <TimelogTaskSettings /> : null}
              {isHrOrAdmin ? <SeasonalThemeSettingsSection /> : null}
              {PULSE_ENABLED && isHrOrAdmin ? <PulseScoreSettingsSection /> : null}
              <SettingsSaveBar dirty={form.dirty} saving={form.isSaving} onSave={() => void form.save()} onDiscard={form.discard} />
            </div>
          </div>
        </div>
      </OnboardingGate>
    </DashboardPageShell>
  );
}
