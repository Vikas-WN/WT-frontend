"use client";

import { useState } from "react";

import { useUserPreferences } from "@/context/UserPreferencesContext";
import type { UserPreferences } from "@/types/user-preferences";

/** The preferences that wait for "Save changes". The others on the page are saved at once. */
const FORM_FIELDS = [
  "timezone", "theme", "density", "reduce_motion", "sound_effects", "haptic_feedback", "festive_look",
  "email_notifications", "desktop_notifications", "week_starts_on", "date_format",
] as const satisfies ReadonlyArray<keyof UserPreferences>;

export type SettingsDraft = Pick<UserPreferences, (typeof FORM_FIELDS)[number]>;
export type SetSetting = <K extends keyof SettingsDraft>(field: K, value: SettingsDraft[K]) => void;

const toDraft = (preferences: UserPreferences): SettingsDraft =>
  Object.fromEntries(FORM_FIELDS.map((field) => [field, preferences[field]])) as SettingsDraft;

export function useSettingsForm() {
  const { preferences, updatePreferences, isSaving, isLoading } = useUserPreferences();
  // Only the edits that are not saved yet, so that another setting saving at once doesn't throw them away.
  const [edits, setEdits] = useState<Partial<SettingsDraft>>({});
  const draft: SettingsDraft = { ...toDraft(preferences), ...edits };

  const setSetting: SetSetting = (field, value) => setEdits((current) => ({ ...current, [field]: value }));

  return {
    draft,
    setSetting,
    preferences,
    dirty: FORM_FIELDS.some((field) => draft[field] !== preferences[field]),
    isLoading,
    isSaving,
    save: () => updatePreferences(draft),
    discard: () => setEdits({}),
  };
}
