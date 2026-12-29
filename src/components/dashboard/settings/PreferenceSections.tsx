"use client";

import { DATE_FORMAT_OPTIONS, DENSITY_OPTIONS, SETTINGS_COPY as COPY, THEME_OPTIONS, WEEK_START_OPTIONS } from "@/constants/settings";
import type { SetSetting, SettingsDraft } from "@/hooks/settings/useSettingsForm";
import { configureFeedback, giveFeedback } from "@/lib/feedback";
import { SettingChoice } from "./SettingChoice";
import { SettingToggle } from "./SettingRow";
import { SettingsSection } from "./SettingsSection";
import { TimezoneSetting } from "./TimezoneSetting";

interface PreferenceSectionsProps {
  draft: SettingsDraft;
  /** What is saved now: a sound preview goes back to it. */
  saved: Pick<SettingsDraft, "sound_effects" | "haptic_feedback">;
  disabled: boolean;
  /** Someone from a client: without what is only about our own people. */
  client?: boolean;
  onChange: SetSetting;
}

/** The settings that wait for "Save changes". */
export function PreferenceSections({ draft, saved, disabled, client = false, onChange }: PreferenceSectionsProps) {
  const changeSound = (next: boolean) => {
    onChange("sound_effects", next);
    if (!next) return;
    // Let them hear it right away, even before they save.
    configureFeedback({ sound: true, haptic: false });
    giveFeedback("approve");
    configureFeedback({ sound: saved.sound_effects, haptic: saved.haptic_feedback });
  };

  return (
    <>
      <SettingsSection id="appearance" {...COPY.appearance}>
        <SettingChoice {...COPY.theme} value={draft.theme} options={THEME_OPTIONS} disabled={disabled} onChange={(next) => onChange("theme", next)} />
        <SettingChoice {...COPY.density} value={draft.density} options={DENSITY_OPTIONS} disabled={disabled} onChange={(next) => onChange("density", next)} />
        {client ? null : <SettingToggle {...COPY.festive} checked={draft.festive_look} disabled={disabled} onChange={(next) => onChange("festive_look", next)} />}
      </SettingsSection>

      {client ? null : <SettingsSection id="feedback" {...COPY.feedback}>
        <SettingToggle {...COPY.motion} checked={draft.reduce_motion} disabled={disabled} onChange={(next) => onChange("reduce_motion", next)} />
        <SettingToggle {...COPY.sound} checked={draft.sound_effects} disabled={disabled} onChange={changeSound} />
        <SettingToggle {...COPY.haptic} checked={draft.haptic_feedback} disabled={disabled} onChange={(next) => onChange("haptic_feedback", next)} />
      </SettingsSection>}

      <SettingsSection id="notifications" {...COPY.notifications}>
        <SettingToggle {...(client ? COPY.emailClient : COPY.email)} checked={draft.email_notifications} disabled={disabled} onChange={(next) => onChange("email_notifications", next)} />
        <SettingToggle {...COPY.inApp} checked={draft.desktop_notifications} disabled={disabled} onChange={(next) => onChange("desktop_notifications", next)} />
      </SettingsSection>

      <SettingsSection id="calendar" {...COPY.calendar}>
        <TimezoneSetting value={draft.timezone} onChange={(next) => onChange("timezone", next)} />
        <SettingChoice {...COPY.dateFormat} value={draft.date_format} options={DATE_FORMAT_OPTIONS} disabled={disabled} onChange={(next) => onChange("date_format", next)} />
        <SettingChoice {...COPY.weekStart} value={draft.week_starts_on} options={WEEK_START_OPTIONS} disabled={disabled} onChange={(next) => onChange("week_starts_on", next)} />
      </SettingsSection>
    </>
  );
}
