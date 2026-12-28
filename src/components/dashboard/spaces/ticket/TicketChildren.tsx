"use client";

import { Plus } from "lucide-react";

import { StatusMark } from "@/components/dashboard/spaces/TicketMarks";
import { TicketSection } from "@/components/dashboard/spaces/ticket/TicketSection";
import { WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import { Button } from "@/components/ui/button";
import { TICKET_COPY as COPY } from "@/constants/spaces";
import type { SpacePage } from "@/hooks/spaces/useSpacePage";
import type { Space, Ticket, TicketRef } from "@/types/space";
import { ticketName } from "@/utils/spaces";

function TicketLine({ space, one, onOpen }: { space: Space; one: TicketRef; onOpen: (number: number) => void }) {
  return (
    <button type="button" onClick={() => onOpen(one.number)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm outline-none hover:bg-wt-surface-2 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-wt-brand">
      <WorkTypeIcon type={space.work_types.find((type) => type.id === one.work_type_id)} />
      <span className="shrink-0 text-xs tabular-nums text-wt-text-muted">{ticketName(space.key, one.number)}</span>
      <span className="min-w-0 flex-1 truncate text-wt-text">{one.title}</span>
      <StatusMark status={space.statuses.find((status) => status.id === one.status_id)} />
    </button>
  );
}

/** The way up: the epic or ticket this one belongs to. */
export function TicketParent({ space, parent, onOpen }: { space: Space; parent: TicketRef; onOpen: (number: number) => void }) {
  return (
    <button type="button" onClick={() => onOpen(parent.number)} className="flex max-w-full items-center gap-1.5 rounded text-left text-sm text-wt-text-muted outline-none hover:text-wt-text hover:underline focus-visible:ring-2 focus-visible:ring-wt-brand">
      <WorkTypeIcon type={space.work_types.find((type) => type.id === parent.work_type_id)} />
      <span className="truncate">{COPY.partOf} {ticketName(space.key, parent.number)}: {parent.title}</span>
    </button>
  );
}

/** The tickets that are part of this one. */
export function TicketChildren({ space, ticket, canWrite, page }: { space: Space; ticket: Ticket; canWrite: boolean; page: SpacePage }) {
  const level = space.work_types.find((type) => type.id === ticket.work_type_id)?.level;
  const subtasks = level === "STANDARD";
  const possible = space.work_types.some((type) => type.level === (subtasks ? "SUBTASK" : "STANDARD"));
  const add = canWrite && possible ? <Button variant="ghost" size="sm" onClick={() => page.start({ parent: ticket.number, subtask: subtasks })}><Plus aria-hidden /> {subtasks ? COPY.addSubtask : COPY.addChild}</Button> : null;
  if (level === "SUBTASK" || (ticket.children.length === 0 && !add)) return null;
  return (
    <TicketSection title={subtasks ? COPY.subtasks : COPY.children} action={add}>
      {ticket.children.length > 0 ? (
        <ul className="divide-y divide-wt-border overflow-hidden rounded-lg border border-wt-border">
          {ticket.children.map((one) => <li key={one.number}><TicketLine space={space} one={one} onOpen={page.openTicket} /></li>)}
        </ul>
      ) : <p className="text-sm text-wt-text-muted">{COPY.noChildren}</p>}
    </TicketSection>
  );
}
