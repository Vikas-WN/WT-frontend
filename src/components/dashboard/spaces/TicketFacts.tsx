import { CalendarClock, ListTree, MessageSquare, Paperclip, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { BOARD_COPY as COPY } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { TicketCard } from "@/types/space";
import { isPastDue } from "@/utils/sprints";

function Fact({ icon: Icon, label, late = false, children }: { icon: LucideIcon; label: string; late?: boolean; children: ReactNode }) {
  return (
    <span title={label} className={cn("inline-flex items-center gap-1 tabular-nums", late && "font-medium text-wt-danger")}>
      <Icon role="img" aria-label={label} className="size-3.5" />{children}
    </span>
  );
}

/** The day it is due, in red once that is over. */
export function DueFact({ card, late }: { card: TicketCard; late: boolean }) {
  if (!card.due_date) return null;
  return <Fact icon={CalendarClock} late={late} label={late ? COPY.overdue : COPY.due(card.due_date)}>{card.due_date.slice(0, 5)}</Fact>;
}

/** When it is due and what hangs on it. Only what there is. */
export function TicketFacts({ card, done }: { card: TicketCard; done: boolean }) {
  return (
    <>
      <DueFact card={card} late={!done && isPastDue(card)} />
      {card.subtasks > 0 ? <Fact icon={ListTree} label={COPY.subtasks(card.subtasks_done, card.subtasks)}>{card.subtasks_done}/{card.subtasks}</Fact> : null}
      {card.comments > 0 ? <Fact icon={MessageSquare} label={COPY.comments(card.comments)}>{card.comments}</Fact> : null}
      {card.files > 0 ? <Fact icon={Paperclip} label={COPY.files(card.files)}>{card.files}</Fact> : null}
    </>
  );
}

export const hasFacts = (card: TicketCard) => Boolean(card.due_date) || card.subtasks + card.comments + card.files > 0;

/** How big it is, in points. */
export function Estimate({ points }: { points: number | null }) {
  if (points === null) return null;
  return <span title={COPY.estimate(points)} className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-wt-surface-3 px-1.5 text-xs font-medium tabular-nums text-wt-text"><span className="sr-only">{COPY.estimate(points)}</span><span aria-hidden>{points}</span></span>;
}
