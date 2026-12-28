import { CalendarClock, ListTree, MessageSquare, Paperclip } from "lucide-react";
import type { HTMLAttributes } from "react";

import { CardMenu } from "@/components/dashboard/spaces/board/CardMenu";
import { PriorityMark } from "@/components/dashboard/spaces/TicketMarks";
import { WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { BOARD_COPY as COPY } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { BoardColumn, Space, SpaceBoard, TicketCard } from "@/types/space";
import { compareApiDates, todayApiDate } from "@/utils/apiDate";
import { personKey } from "@/utils/person";
import { ticketName } from "@/utils/spaces";

interface Props {
  space: Space;
  board: SpaceBoard;
  card: TicketCard;
  index: number;
  count: number;
  canWrite: boolean;
  lifted: boolean;
  dragProps?: HTMLAttributes<HTMLElement> & { draggable: boolean };
  onOpen: (number: number) => void;
  onPlace: (column: BoardColumn, index: number) => void;
}

/** One ticket on a board. A click opens it; the mouse drags it; its menu moves it by finger or keyboard. */
export function BoardCard({ space, board, card, index, count, canWrite, lifted, dragProps, onOpen, onPlace }: Props) {
  const name = ticketName(space.key, card.number);
  const done = space.statuses.find((status) => status.id === card.status_id)?.category === "DONE";
  const late = card.due_date !== null && !done && compareApiDates(card.due_date, todayApiDate()) < 0;
  return (
    <li data-card {...dragProps} className={cn("group relative rounded-lg border border-wt-border bg-wt-surface-1 p-3 shadow-xs transition-[border-color,opacity] hover:border-wt-border-hi", canWrite && "cursor-grab active:cursor-grabbing", lifted && "opacity-40")}>
      <div className="flex items-start gap-1">
        {/* The button's area is the whole card, so a click anywhere on it opens the ticket. */}
        <button type="button" onClick={() => onOpen(card.number)} className="min-w-0 flex-1 text-left text-sm font-medium text-wt-text outline-none [overflow-wrap:anywhere] after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-wt-brand">
          <span className={cn(done && "text-wt-text-muted")}>{card.title}</span>
        </button>
        {canWrite ? <CardMenu space={space} board={board} card={card} index={index} count={count} onPlace={onPlace} /> : null}
      </div>
      {card.parent && board.lanes !== "EPIC" ? <p className="mt-1.5 w-fit max-w-full truncate rounded bg-wt-surface-3 px-1.5 py-0.5 text-2xs text-wt-text-muted">{card.parent.title}</p> : null}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-wt-text-muted">
        <WorkTypeIcon type={space.work_types.find((type) => type.id === card.work_type_id)} />
        <span className={cn("tabular-nums", done && "line-through")}>{name}</span>
        <PriorityMark symbol={space.priority_icons?.[card.priority]} priority={card.priority} />
        {card.due_date ? (
          <span title={late ? COPY.overdue : COPY.due(card.due_date)} className={cn("inline-flex items-center gap-1 tabular-nums", late && "font-medium text-wt-danger")}>
            <CalendarClock aria-label={late ? COPY.overdue : COPY.due("")} className="size-3.5" />{card.due_date.slice(0, 5)}
          </span>
        ) : null}
        {card.subtasks > 0 ? <span title={COPY.subtasks(card.subtasks_done, card.subtasks)} className="inline-flex items-center gap-1 tabular-nums"><ListTree aria-hidden className="size-3.5" />{card.subtasks_done}/{card.subtasks}</span> : null}
        {card.comments > 0 ? <span title={COPY.comments(card.comments)} className="inline-flex items-center gap-1 tabular-nums"><MessageSquare aria-hidden className="size-3.5" />{card.comments}</span> : null}
        {card.files > 0 ? <span title={COPY.files(card.files)} className="inline-flex items-center gap-1 tabular-nums"><Paperclip aria-hidden className="size-3.5" />{card.files}</span> : null}
        {card.assignee ? <span title={card.assignee.name} className="relative z-[1] ml-auto flex"><PersonFace name={card.assignee.name} who={personKey({ email: card.assignee.email, userId: card.assignee.user_id })} size="xs" /></span> : null}
      </div>
    </li>
  );
}
