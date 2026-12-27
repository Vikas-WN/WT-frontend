"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import type { UserPreferences } from "@/types/user-preferences";

/** A yes or no about what others may see. Saved at once, so an answer is never lost with an unsaved form. */
export function PrivacyCheckbox({ name, title, hint }: { name: keyof Pick<UserPreferences, "celebrate_in_chat" | "share_phone" | "show_away_in_chat">; title: string; hint: string }) {
  const { preferences, updatePreferences, isLoading, loadFailed, isSaving } = useUserPreferences();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-wt-border bg-wt-surface-2/50 px-4 py-3.5 dark:bg-black/20">
      <span>
        <span className="block text-sm font-medium text-wt-text">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-wt-text-muted">{hint}</span>
      </span>
      <Checkbox className="shrink-0" checked={preferences[name]} disabled={isLoading || loadFailed || isSaving} onCheckedChange={(next) => void updatePreferences({ [name]: next === true })} />
    </label>
  );
}
