"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { BoardPanel } from "@/components/dashboard/spaces/settings/BoardPanel";
import { SettingsCard } from "@/components/dashboard/spaces/settings/SettingsCard";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LANES_LABEL, SPACE_COPY, SPACE_SETTINGS_COPY as COPY } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { spaceService } from "@/services/space.service";
import type { Space, SpaceBoard } from "@/types/space";

export function BoardSettings({ space }: { space: Space }) {
  const change = useChangeSpace();
  // UI state: the board whose panel is open ("new" for one more), and the one about to be removed.
  const [open, setOpen] = useState<SpaceBoard | "new" | null>(null);
  const [removing, setRemoving] = useState<SpaceBoard | null>(null);

  return (
    <SettingsCard title={COPY.boards} hint={COPY.boardsHint}>
      <ul className="divide-y divide-wt-border rounded-lg border border-wt-border">
        {space.boards.map((board) => (
          <li key={board.id} className="flex items-center gap-2 px-3 py-2 text-sm">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-wt-text">{board.name}</span>
              <span className="block truncate text-xs text-wt-text-muted">{board.columns.map((column) => column.name).join(" · ")} · {LANES_LABEL[board.lanes]}</span>
            </span>
            <Button variant="ghost" size="icon-sm" aria-label={`${SPACE_COPY.editBoard}: ${board.name}`} onClick={() => setOpen(board)}><Pencil aria-hidden /></Button>
            <Button variant="ghost" size="icon-sm" disabled={space.boards.length === 1} aria-label={COPY.remove(board.name)} onClick={() => setRemoving(board)}><Trash2 aria-hidden /></Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" onClick={() => setOpen("new")}><Plus aria-hidden /> {SPACE_COPY.addBoard}</Button>
      {open ? <BoardPanel space={space} board={open === "new" ? null : open} onClose={() => setOpen(null)} /> : null}
      <ConfirmDialog
        open={removing !== null}
        tone="danger"
        title={COPY.removeBoardTitle(removing?.name ?? "")}
        description={COPY.removeBoardHint}
        confirmLabel={COPY.removeBoard}
        loading={change.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing) change.mutate(() => spaceService.removeBoard(space.key, removing.id), { onSettled: () => setRemoving(null) }); }}
      />
    </SettingsCard>
  );
}
