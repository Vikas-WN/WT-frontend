"use client";

import { useUserPreferences } from "@/context/UserPreferencesContext";
import type { UserPreferences } from "@/types/user-preferences";
import { SettingToggle } from "./SettingRow";

/** A yes or no about what others may see. Saved at once, so an answer is never lost with an unsaved form. */
export function PrivacyCheckbox({ name, title, hint }: { name: keyof Pick<UserPreferences, "celebrate_in_chat" | "share_phone" | "show_away_in_chat">; title: string; hint: string }) {
  const { preferences, updatePreferences, isLoading, loadFailed, isSaving } = useUserPreferences();
  return <SettingToggle title={title} hint={hint} checked={preferences[name]} disabled={isLoading || loadFailed || isSaving} onChange={(next) => void updatePreferences({ [name]: next })} />;
}
