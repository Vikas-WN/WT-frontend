"use client";

import { ChevronDown } from "lucide-react";
import { Fragment, useId, useState } from "react";

import { BacklogRow } from "@/components/dashboard/spaces/backlog/BacklogRow";
import { OverdueButton, SprintActions, SprintFacts, type SprintStep } from "@/components/dashboard/spaces/backlog/SprintHead";
import { QuickAdd } from "@/components/dashboard/spaces/QuickAdd";
import { QUICK_ADD_COPY, SPACE_COPY, SPRINT_COPY as COPY } from "@/constants/spaces";
import { sectionId, type BacklogApi } from "@/hooks/spaces/useBacklogView";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import { cn } from "@/lib/utils";
import type { PlanSection, Space, Sprint } from "@/types/space";

interface Props {
  space: Space;
  page: SpacePage;
  section: PlanSection;
  api: BacklogApi;
  onStep: (sprint: Sprint, step: SprintStep) => void;
}

const DropLine = () => (
  <li aria-hidden className="pointer-events-none relative h-0 !border-0">
    <span className="absolute inset-x-0 -top-px z-10 h-0.5 bg-wt-brand" />
  </li>
);

/** The tickets of one sprint under its name, or those of the backlog, whose name stands above it. */
export function BacklogSection({ space, page, section, api, onStep }: Props) {
  const id = useId();
  // UI state: whether its tickets are shown.
  const [open, setOpen] = useState(true);
  const { drag, actions } = api;
  const own = sectionId(section);
  const sprint = space.sprints.find((one) => one.id === section.sprint_id);
  const name = sprint?.name ?? COPY.backlog;
  const { cards, total, points } = section;
  const spot = drag.spot?.list === own ? drag.spot.index : null;

  return (
    <section aria-label={name} className={cn("overflow-hidden rounded-xl border bg-wt-surface-1", sprint?.state === "ACTIVE" ? "border-wt-border-hi" : "border-wt-border")}>
      {sprint ? <header className="flex border-b border-wt-border flex-wrap items-center gap-x-3 gap-y-2 bg-wt-surface-2 px-3 py-2.5">
        <button type="button" aria-expanded={open} aria-controls={id} aria-label={COPY.collapse(name)} onClick={() => setOpen(!open)} className="grid size-7 cursor-pointer place-items-center rounded-md text-wt-text-muted outline-none hover:bg-wt-surface-3 focus-visible:ring-2 focus-visible:ring-wt-brand pointer-coarse:size-11">
          <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-150 motion-reduce:transition-none", !open && "-rotate-90")} />
        </button>
        <h3 className="font-semibold text-wt-text">{name}</h3>
        <SprintFacts sprint={sprint} section={section} />
        <OverdueButton page={page} count={section.late} />
        <span className="ml-auto text-xs tabular-nums text-wt-text-muted">{SPACE_COPY.count(total)}{points > 0 ? ` · ${COPY.points(points)}` : ""}</span>
        {page.isAdmin ? <SprintActions sprint={sprint} empty={total === 0} onStep={(step) => onStep(sprint, step)} /> : null}
        {sprint.goal ? <p className="w-full pl-10 text-sm text-wt-text-muted [overflow-wrap:anywhere]">{sprint.goal}</p> : null}
      </header> : null}
      <div id={id} hidden={!open}>
        <ul {...drag.list(own, drag.moving !== null)} className={cn("divide-y divide-wt-border", cards.length === 0 && "min-h-14", spot !== null && "bg-wt-brand-soft")}>
          {cards.map((card, index) => (
            <Fragment key={card.number}>
              {spot === index ? <DropLine /> : null}
              <BacklogRow space={space} card={card} section={own} index={index} count={cards.length} canWrite={page.canWrite} lifted={drag.moving?.number === card.number} actions={actions} />
            </Fragment>
          ))}
          {cards.length === 0 ? <li className="grid min-h-14 place-items-center px-4 text-center text-sm text-wt-text-muted">{sprint ? COPY.empty : COPY.emptyBacklog}</li> : null}
          {spot !== null && spot === cards.length ? <DropLine /> : null}
        </ul>
        {cards.length < total ? <p className="border-t border-wt-border px-4 py-2 text-xs text-wt-text-muted">{COPY.more(cards.length, total)}</p> : null}
        {page.canWrite ? <div className="border-t border-wt-border p-1"><QuickAdd space={space} sprint={section.sprint_id} label={`${QUICK_ADD_COPY.open}, ${name}`} /></div> : null}
      </div>
    </section>
  );
}
