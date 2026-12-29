"use client";

import { useState } from "react";

import { SettingsCard } from "@/components/dashboard/spaces/settings/SettingsCard";
import { SymbolPicker } from "@/components/dashboard/spaces/settings/SymbolPicker";
import { PriorityMark } from "@/components/dashboard/spaces/TicketMarks";
import { PRIORITIES, PRIORITY_LABEL, SPACE_SETTINGS_COPY as COPY } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space, TicketPriority } from "@/types/space";

/** The symbols beside the priorities. Without one, a priority has its usual arrow. */
export function AppearanceSettings({ space }: { space: Space }) {
  const change = useChangeSpace();
  // The symbols as they are being chosen, until they are saved.
  const [icons, setIcons] = useState(space.priority_icons ?? {});

  function pick(priority: TicketPriority, symbol: string | null | undefined) {
    const next = { ...icons };
    if (symbol) next[priority] = symbol;
    else delete next[priority];
    setIcons(next);
  }

  const save = () => change.mutate(() => spaceService.update(space.key, { priority_icons: icons }), { onSuccess: () => showSuccessToast(COPY.saved) });
  return (
    <SettingsCard title={COPY.priorities} hint={COPY.prioritiesHint} disabled={change.isPending} onSave={save}>
      <div className="grid gap-3 sm:grid-cols-2">
        {PRIORITIES.map((priority) => (
          <div key={priority} className="flex items-center justify-between gap-2 rounded-lg bg-wt-surface-2 px-3 py-2">
            <PriorityMark priority={priority} symbol={icons[priority]} long />
            <SymbolPicker label={COPY.iconFor(PRIORITY_LABEL[priority])} value={icons[priority]} onChange={(symbol) => pick(priority, symbol)} />
          </div>
        ))}
      </div>
    </SettingsCard>
  );
}
