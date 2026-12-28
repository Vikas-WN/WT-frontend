"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { SEASONAL_COPY, SEASONAL_QUERY_KEYS, SEASONAL_THEME_IDS } from "@/constants/seasonal";
import { hrmsService } from "@/services/hrms.service";
import { notifyError, notifySuccess } from "@/lib/notify";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import { Button } from "@/components/ui/button";
import type { SeasonalThemeId } from "@/types/seasonal";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SEASONAL_SETTINGS_COPY, SETTINGS_COPY } from "@/constants/settings";
import { SettingToggle } from "./SettingRow";
import { SettingsSection } from "./SettingsSection";
import { UpcomingSeasons } from "./UpcomingSeasons";

/** Settings → Seasonal look (HR / Admin): switch the festive touches on, and pick which festivals get one. The date does the rest. */
export function SeasonalThemeSettingsSection() {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch } = useQuery({
    queryKey: SEASONAL_QUERY_KEYS.admin,
    queryFn: () => hrmsService.getSeasonalThemeSettings(),
  });
  // UI state: edits not yet saved.
  const [enabled, setEnabled] = useState(false);
  const [themes, setThemes] = useState<SeasonalThemeId[]>([]);

  // Side effect: take on what the server says, whenever it (re)loads.
  useEffect(() => {
    if (!data) return;
    setEnabled(Boolean(data.enabled));
    setThemes(data.themes ?? []);
  }, [data]);

  const save = useMutation({
    mutationFn: () => hrmsService.updateSeasonalThemeSettings({ enabled, themes }),
    onSuccess: async () => {
      notifySuccess("Seasonal look saved.");
      await queryClient.invalidateQueries({ queryKey: SEASONAL_QUERY_KEYS.current });
      await queryClient.invalidateQueries({ queryKey: SEASONAL_QUERY_KEYS.admin });
    },
    onError: (error) => notifyError(toUserFriendlyApiErrorMessage(error, "Couldn't save the seasonal look.")),
  });

  const dirty = data ? enabled !== data.enabled || themes.slice().sort().join() !== (data.themes ?? []).slice().sort().join() : false;
  const toggleTheme = (id: SeasonalThemeId) =>
    setThemes((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

  return (
    <SettingsSection id="seasonal" title={SEASONAL_SETTINGS_COPY.title} description={SEASONAL_SETTINGS_COPY.description} meta={SETTINGS_COPY.adminOnly}>
      {isLoading ? <div className="p-4"><FormFieldsSkeleton rows={2} /></div> : null}
      {!isLoading && !data ? <div className="p-4"><LoadFailed what="the seasonal look" onRetry={() => void refetch()} /></div> : null}
      {data ? (
        <>
          <SettingToggle
            title={SEASONAL_SETTINGS_COPY.show}
            hint={data.active ? `Showing now: ${SEASONAL_COPY[data.active].label}` : SEASONAL_SETTINGS_COPY.noneActive}
            checked={enabled}
            onChange={setEnabled}
          />
          {SEASONAL_THEME_IDS.map((id) => (
            <SettingToggle key={id} title={SEASONAL_COPY[id].label} hint={SEASONAL_COPY[id].blurb} checked={themes.includes(id)} disabled={!enabled} onChange={() => toggleTheme(id)} />
          ))}
          {data.upcoming?.length > 0 ? <UpcomingSeasons upcoming={data.upcoming} /> : null}
          <div className="px-4 py-3">
            <Button type="button" variant="outline" disabled={!dirty || save.isPending} onClick={() => save.mutate()}>
              {save.isPending ? SETTINGS_COPY.saving : SEASONAL_SETTINGS_COPY.save}
            </Button>
          </div>
        </>
      ) : null}
    </SettingsSection>
  );
}
