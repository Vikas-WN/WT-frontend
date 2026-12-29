import { MoreHorizontal } from "lucide-react";
import { memo } from "react";

import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { useSpaceName } from "@/components/dashboard/spaces/SpaceName";
import { DueFact, Estimate, TicketFacts } from "@/components/dashboard/spaces/TicketFacts";
import { PriorityMark, StatusMark } from "@/components/dashboard/spaces/TicketMarks";
import { WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { SPRINT_COPY as COPY } from "@/constants/spaces";
import type { BacklogApi } from "@/hooks/spaces/useBacklogView";
import { dragProps } from "@/hooks/spaces/useTicketDrag";
import { cn } from "@/lib/utils";
import type { Space, TicketCard } from "@/types/space";
import { ticketName } from "@/utils/spaces";
import { isPastDue, openSprints } from "@/utils/sprints";

interface Props {
  space: Space;
  card: TicketCard;
  section: string;
  index: number;
  count: number;
  canWrite: boolean;
  lifted: boolean;
  actions: BacklogApi["actions"];
}

/** One ticket in a sprint or the backlog, on one line. The menu does what dragging does, for a finger or the keyboard. */
export const BacklogRow = memo(function BacklogRow({ space, card, section, index, count, canWrite, lifted, actions }: Props) {
  const nameOf = useSpaceName();
  const status = space.statuses.find((one) => one.id === card.status_id);
  const done = status?.category === "DONE";
  const late = !done && isPastDue(card);
  const name = ticketName(space.key, card.number);
  const places = [...openSprints(space.sprints).map((sprint) => ({ id: String(sprint.id), name: sprint.name })), { id: "backlog", name: COPY.backlog }].filter((place) => place.id !== section);
  return (
    <li
      data-card={card.number}
      {...(canWrite ? dragProps(card, actions) : null)}
      className={cn("group relative flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 bg-wt-surface-1 px-3 py-2 text-sm transition-[background-color,opacity] duration-150 [contain-intrinsic-size:auto_2.75rem] [content-visibility:auto] hover:bg-wt-surface-2 motion-reduce:transition-none sm:flex-nowrap", canWrite && "cursor-grab active:cursor-grabbing", lifted && "opacity-40")}
    >
      <WorkTypeIcon type={space.work_types.find((type) => type.id === card.work_type_id)} />
      <span className="w-20 shrink-0 truncate text-xs tabular-nums text-wt-text-muted">{name}</span>
      <button type="button" onClick={() => actions.open(card.number)} className="order-last min-w-0 basis-full text-left font-medium text-wt-text outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-wt-brand sm:order-none sm:flex-1 sm:basis-0">
        <span className={cn("block sm:truncate", done && "text-wt-text-muted line-through decoration-wt-border-hi")}>{card.title}</span>
      </button>
      {card.parent ? <span className="hidden max-w-40 truncate rounded bg-wt-brand-soft px-1.5 py-0.5 text-2xs font-medium text-wt-brand xl:block">{card.parent.title}</span> : null}
      <span className="hidden items-center gap-3 text-xs text-wt-text-muted lg:flex"><TicketFacts card={card} done={done} /></span>
      <span className="ml-auto flex shrink-0 items-center gap-2.5 sm:ml-0">
        {late ? <span className="text-xs lg:hidden"><DueFact card={card} late /></span> : null}
        <StatusMark status={status} />
        <Estimate points={card.estimate} />
        <PriorityMark symbol={space.priority_icons?.[card.priority]} priority={card.priority} bare />
        <span className="flex w-6 justify-center">{card.assignee ? <span title={nameOf(card.assignee)} className="relative z-[1] flex"><SpaceFace person={card.assignee} size="xs" /></span> : null}</span>
      </span>
      {canWrite ? (
        <Menu>
          <MenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={COPY.moveTicket(name)} className="relative z-[1] shrink-0 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-100" />}><MoreHorizontal aria-hidden /></MenuTrigger>
          <MenuContent>
            <p className="px-2 py-1 text-xs font-medium text-wt-text-muted">{COPY.moveTo}</p>
            {places.map((place) => <MenuItem key={place.id} onClick={() => actions.place(card, place.id, Number.MAX_SAFE_INTEGER)}>{place.name}</MenuItem>)}
            {count > 1 ? (
              <>
                <MenuSeparator />
                <MenuItem disabled={index === 0} onClick={() => actions.place(card, section, 0)}>{COPY.toTop}</MenuItem>
                <MenuItem disabled={index === count - 1} onClick={() => actions.place(card, section, count)}>{COPY.toBottom}</MenuItem>
              </>
            ) : null}
          </MenuContent>
        </Menu>
      ) : null}
    </li>
  );
});
