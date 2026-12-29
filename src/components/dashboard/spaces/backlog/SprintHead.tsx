import { CalendarClock, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { SPRINT_COPY as COPY, SPRINT_STATE } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { PlanSection, Sprint } from "@/types/space";
import { daysLeft, sprintDates } from "@/utils/sprints";

export type SprintStep = "edit" | "start" | "end" | "remove";

/** What an administrator can do with a sprint: the next step as a button, the rest in a menu. */
export function SprintActions({ sprint, empty, onStep }: { sprint: Sprint; empty: boolean; onStep: (step: SprintStep) => void }) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      {sprint.state === "ACTIVE"
        ? <Button variant="outline" size="sm" onClick={() => onStep("end")}>{COPY.end}</Button>
        : <Button variant="outline" size="sm" disabled={empty} title={empty ? COPY.startEmpty : undefined} onClick={() => onStep("start")}>{COPY.start}</Button>}
      <Menu>
        <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={COPY.actions(sprint.name)} />}><MoreHorizontal aria-hidden /></MenuTrigger>
        <MenuContent>
          <MenuItem onClick={() => onStep("edit")}>{COPY.editShort}</MenuItem>
          {sprint.state === "PLANNED" ? <MenuItem danger onClick={() => onStep("remove")}>{COPY.remove}</MenuItem> : null}
        </MenuContent>
      </Menu>
    </span>
  );
}

/** How many are overdue. Selecting it shows only those, and all of them again. */
export function OverdueButton({ page, count }: { page: SpacePage; count: number }) {
  const { filter, setFilter } = page;
  const only = filter.due === "overdue";
  if (!count) return null;
  return (
    <button type="button" aria-pressed={only} title={COPY.overdueHint} onClick={() => setFilter({ ...filter, due: only ? "" : "overdue" })} className={cn("inline-flex cursor-pointer items-center gap-1 rounded-full bg-wt-danger-soft px-2 py-0.5 text-xs font-medium tabular-nums text-wt-danger outline-none hover:underline focus-visible:ring-2 focus-visible:ring-wt-brand pointer-coarse:min-h-9", only && "ring-1 ring-wt-danger")}>
      <CalendarClock aria-hidden className="size-3.5" />{COPY.overdue(count)}
    </button>
  );
}

/** When the sprint is, and how far it has come. */
export function SprintFacts({ sprint, section }: { sprint: Sprint; section: PlanSection }) {
  const left = sprint.state === "ACTIVE" ? daysLeft(sprint.end_date, new Date()) : null;
  return (
    <>
      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", sprint.state === "ACTIVE" ? "bg-wt-success-soft text-wt-success" : "bg-wt-surface-3 text-wt-text-muted")}>{SPRINT_STATE[sprint.state]}</span>
      {sprint.start_date || sprint.end_date ? <span className="text-xs tabular-nums text-wt-text-muted">{sprintDates(sprint)}</span> : null}
      {left !== null ? <span className={cn("text-xs", left < 0 ? "font-medium text-wt-danger" : "text-wt-text-muted")}>{COPY.daysLeft(left)}</span> : null}
      {sprint.state === "ACTIVE" && section.total > 0 ? (
        <span title={COPY.progress(section.done, section.total)} className="flex items-center gap-2 text-xs tabular-nums text-wt-text-muted">
          <span aria-hidden className="h-1.5 w-24 overflow-hidden rounded-full bg-wt-surface-3"><span className="block h-full rounded-full bg-wt-success-solid transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(section.done / section.total) * 100}%` }} /></span>
          {COPY.progress(section.done, section.total)}
        </span>
      ) : null}
    </>
  );
}
