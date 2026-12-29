"use client";

import { Inbox, Plus, Timer } from "lucide-react";
import { useState } from "react";

import { BacklogSection } from "@/components/dashboard/spaces/backlog/BacklogSection";
import { PlanHeading } from "@/components/dashboard/spaces/backlog/PlanHeading";
import { SprintDialog, type OpenSprintDialog } from "@/components/dashboard/spaces/backlog/SprintDialog";
import { OverdueButton } from "@/components/dashboard/spaces/backlog/SprintHead";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { SPACE_COPY, SPACES_COPY, SPRINT_COPY as COPY } from "@/constants/spaces";
import { sectionId, useBacklogView } from "@/hooks/spaces/useBacklogView";
import { useGlide } from "@/hooks/spaces/useGlide";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { PlanSection, Space } from "@/types/space";

/** Two parts: the sprints, and under them the backlog, which is what no sprint has yet. */
export function BacklogView({ space, page }: { space: Space; page: SpacePage }) {
  const api = useBacklogView(space, page);
  const { backlog, sections } = api;
  const box = useGlide(backlog.data?.sections, api.dropped);
  // UI state: which sprint is being planned, changed, started or ended.
  const [dialog, setDialog] = useState<OpenSprintDialog | null>(null);

  if (backlog.isPending) return <TableRowsSkeleton rows={8} />;
  if (!backlog.data) return <EmptyState title={SPACE_COPY.loadFailed} action={<Button variant="outline" onClick={() => void backlog.refetch()}>{SPACES_COPY.retry}</Button>} />;

  const sprints = sections.filter((section) => section.sprint_id !== null);
  const waiting = sections.find((section) => section.sprint_id === null);
  const list = (section: PlanSection) => <BacklogSection key={sectionId(section)} space={space} page={page} section={section} api={api} onStep={(sprint, step) => setDialog({ step, sprint, section })} />;

  return (
    <div ref={box} className="space-y-8">
      <p aria-live="polite" className="sr-only">{api.said}</p>
      <div className="space-y-3">
        <PlanHeading icon={Timer} title={COPY.sprints} hint={COPY.sprintsHint}>
        {page.isAdmin ? <Button variant="outline" title={COPY.createHint} onClick={() => setDialog({ step: "create" })}><Plus aria-hidden /> {COPY.create}</Button> : null}
        </PlanHeading>
        {sprints.map(list)}
        {sprints.length === 0 ? <p className="rounded-xl border border-dashed border-wt-border px-4 py-6 text-center text-sm text-wt-text-muted">{COPY.noSprints}{page.isAdmin ? ` ${COPY.noSprintsAdmin}` : ""}</p> : null}
      </div>
      {waiting ? (
        <div className="space-y-3">
          <PlanHeading icon={Inbox} title={COPY.backlog} hint={COPY.backlogHint}>
            <OverdueButton page={page} count={waiting.late} />
            <span className="text-xs tabular-nums text-wt-text-muted">{SPACE_COPY.count(waiting.total)}{waiting.points > 0 ? ` · ${COPY.points(waiting.points)}` : ""}</span>
          </PlanHeading>
          {list(waiting)}
        </div>
      ) : null}
      {dialog ? <SprintDialog space={space} dialog={dialog} onClose={() => setDialog(null)} /> : null}
    </div>
  );
}
