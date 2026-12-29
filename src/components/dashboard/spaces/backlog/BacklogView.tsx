"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { BacklogSection } from "@/components/dashboard/spaces/backlog/BacklogSection";
import { SprintDialog, type OpenSprintDialog } from "@/components/dashboard/spaces/backlog/SprintDialog";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { SPACE_COPY, SPACES_COPY, SPRINT_COPY as COPY } from "@/constants/spaces";
import { sectionId, useBacklogView } from "@/hooks/spaces/useBacklogView";
import { useGlide } from "@/hooks/spaces/useGlide";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { Space } from "@/types/space";

/** What comes next: the open sprints, and under them everything that waits. */
export function BacklogView({ space, page }: { space: Space; page: SpacePage }) {
  const api = useBacklogView(space, page);
  const { backlog, sections } = api;
  const box = useGlide(backlog.data?.sections, api.dropped);
  // UI state: which sprint is being planned, changed, started or ended.
  const [dialog, setDialog] = useState<OpenSprintDialog | null>(null);

  if (backlog.isPending) return <TableRowsSkeleton rows={8} />;
  if (!backlog.data) return <EmptyState title={SPACE_COPY.loadFailed} action={<Button variant="outline" onClick={() => void backlog.refetch()}>{SPACES_COPY.retry}</Button>} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-wt-text-muted">{COPY.backlogHint}</p>
        {page.isAdmin ? <Button variant="outline" title={COPY.createHint} onClick={() => setDialog({ step: "create" })}><Plus aria-hidden /> {COPY.create}</Button> : null}
      </div>
      <p aria-live="polite" className="sr-only">{api.said}</p>
      <div ref={box} className="space-y-4">
        {sections.map((section) => <BacklogSection key={sectionId(section)} space={space} page={page} section={section} api={api} onStep={(sprint, step) => setDialog({ step, sprint, section })} />)}
      </div>
      {dialog ? <SprintDialog space={space} dialog={dialog} onClose={() => setDialog(null)} /> : null}
    </div>
  );
}
