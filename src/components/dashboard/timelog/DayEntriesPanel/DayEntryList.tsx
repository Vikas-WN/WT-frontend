"use client";

import { useState } from "react";
import { waveOrigin } from "@/utils/timelog/submitWave";
import type { DayEntriesPanelProps } from "./DayEntriesPanel.types";
import { DayEntryCard } from "./DayEntryCard";

type Props = Pick<DayEntriesPanelProps, "entries" | "wave" | "projectOptions" | "actionLoading" | "onEdit" | "onDelete">;

/** The day's entries, newest first. Mounted per day, once its entries have loaded. */
export function DayEntryList({ entries, wave, projectOptions, actionLoading, onEdit, onDelete }: Props) {
  // UI state: the entries that were here when the day opened; any other was added since and arrives highlighted.
  const [initialIds] = useState(() => new Set(entries.map((entry) => entry.id)));
  // UI state: the card fading out while its delete is on the way.
  const [removingId, setRemovingId] = useState<number | null>(null);

  const remove = (entryId: number) => {
    setRemovingId(entryId);
    // Settles once the list is up to date; after a failed delete the card comes back.
    void onDelete(entryId).finally(() => setRemovingId(null));
  };

  return (
    <ul className="flex flex-col gap-2.5">
      {[...entries].reverse().map((entry, index) => (
        <DayEntryCard
          key={entry.id}
          entry={entry}
          index={index}
          waveFrom={waveOrigin(entry, wave)}
          fresh={!initialIds.has(entry.id)}
          removing={removingId === entry.id}
          disabled={actionLoading}
          projectOptions={projectOptions}
          onEdit={onEdit}
          onDelete={remove}
        />
      ))}
    </ul>
  );
}
