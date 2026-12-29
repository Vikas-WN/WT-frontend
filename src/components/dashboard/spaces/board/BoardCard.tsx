import { memo } from "react";

import { CardMenu } from "@/components/dashboard/spaces/board/CardMenu";
import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { useSpaceName } from "@/components/dashboard/spaces/SpaceName";
import { Estimate, hasFacts, TicketFacts } from "@/components/dashboard/spaces/TicketFacts";
import { PriorityMark } from "@/components/dashboard/spaces/TicketMarks";
import { WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import type { BoardActions } from "@/hooks/spaces/useBoard";
import { dragProps } from "@/hooks/spaces/useTicketDrag";
import { cn } from "@/lib/utils";
import type { Space, SpaceBoard, TicketCard } from "@/types/space";
import { ticketName } from "@/utils/spaces";

interface Props {
  space: Space;
  board: SpaceBoard;
  card: TicketCard;
  index: number;
  count: number;
  canWrite: boolean;
  lifted: boolean;
  actions: BoardActions;
}

/** One ticket on a board. A click opens it; the mouse drags it; its menu moves it by finger or keyboard. Drawn again only when it changed itself. */
export const BoardCard = memo(function BoardCard({ space, board, card, index, count, canWrite, lifted, actions }: Props) {
  const nameOf = useSpaceName();
  const done = space.statuses.find((status) => status.id === card.status_id)?.category === "DONE";
  return (
    <li
      data-card={card.number}
      {...(canWrite ? dragProps(card, actions) : null)}
      className={cn("group relative rounded-lg border border-wt-border bg-wt-surface-raised p-3 shadow-xs transition-[border-color,box-shadow,opacity] duration-150 [contain-intrinsic-size:auto_6rem] [content-visibility:auto] hover:border-wt-border-hi hover:shadow-sm motion-reduce:transition-none", canWrite && "cursor-grab active:cursor-grabbing", lifted && "opacity-40")}
    >
      <div className="flex items-start gap-1">
        {/* The button's area is the whole card, so a click anywhere on it opens the ticket. */}
        <button type="button" onClick={() => actions.open(card.number)} className="min-w-0 flex-1 text-left text-sm font-medium leading-snug text-wt-text outline-none [overflow-wrap:anywhere] after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-wt-brand">
          <span className={cn("line-clamp-3", done && "text-wt-text-muted")}>{card.title}</span>
        </button>
        {canWrite ? <CardMenu space={space} board={board} card={card} index={index} count={count} onPlace={(column, at) => actions.place(card, column, at)} /> : null}
      </div>
      {card.parent && board.lanes !== "EPIC" ? <p className="mt-1.5 w-fit max-w-full truncate rounded bg-wt-brand-soft px-1.5 py-0.5 text-2xs font-medium text-wt-brand">{card.parent.title}</p> : null}
      {hasFacts(card) ? <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-wt-text-muted"><TicketFacts card={card} done={done} /></div> : null}
      <div className="mt-2.5 flex min-h-6 items-center gap-1.5 text-xs text-wt-text-muted">
        <WorkTypeIcon type={space.work_types.find((type) => type.id === card.work_type_id)} />
        <span className="mr-auto tabular-nums">{ticketName(space.key, card.number)}</span>
        <Estimate points={card.estimate} />
        <PriorityMark symbol={space.priority_icons?.[card.priority]} priority={card.priority} bare />
        {card.assignee ? <span title={nameOf(card.assignee)} className="relative z-[1] flex"><SpaceFace person={card.assignee} size="xs" /></span> : null}
      </div>
    </li>
  );
});
