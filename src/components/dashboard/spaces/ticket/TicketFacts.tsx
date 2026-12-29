import type { ReactNode } from "react";

import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { PriorityMark, StatusMark } from "@/components/dashboard/spaces/TicketMarks";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { SPRINT_COPY, TICKET_COPY as COPY } from "@/constants/spaces";
import type { Space, SpacePerson, Ticket } from "@/types/space";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { ticketWhen } from "@/utils/ticketTime";

const Person = ({ person }: { person: SpacePerson }) => <span className="flex items-center gap-2"><SpaceFace person={person} size="xs" /> <span className="min-w-0 truncate"><SpaceName person={person} /></span></span>;

/** Who made it and when. */
export function TicketOrigin({ ticket }: { ticket: Ticket }) {
  return (
    <div className="space-y-1.5 border-t border-wt-border pt-4 text-xs text-wt-text-muted">
      <p>{COPY.reporter}</p>
      <div className="text-sm text-wt-text"><Person person={ticket.reporter} /></div>
      <p>{COPY.createdAt(ticketWhen(ticket.created_at))}</p>
      <p>{COPY.updated(ticketWhen(ticket.updated_at))}</p>
    </div>
  );
}

/** The ticket's fields for someone who may only read, or change nothing but the status. */
export function TicketFactList({ space, ticket, status }: { space: Space; ticket: Ticket; status?: ReactNode }) {
  const date = (value: string | null) => (value ? formatApiDateDisplay(value) : null);
  return (
    <aside className="space-y-4 text-sm text-wt-text">
      {status ?? <StatusMark status={space.statuses.find((one) => one.id === ticket.status_id)} />}
      <DetailList columns={1} items={[
        { label: COPY.assignee, value: ticket.assignee ? <Person person={ticket.assignee} /> : COPY.nobody },
        { label: COPY.priority, value: <PriorityMark symbol={space.priority_icons?.[ticket.priority]} priority={ticket.priority} long /> },
        { label: SPRINT_COPY.field, value: space.sprints.find((sprint) => sprint.id === ticket.sprint_id)?.name ?? null },
        { label: SPRINT_COPY.estimate, value: ticket.estimate === null ? null : SPRINT_COPY.points(ticket.estimate) },
        { label: COPY.parent, value: ticket.parent?.title ?? null },
        { label: COPY.start, value: date(ticket.start_date) },
        { label: COPY.due, value: date(ticket.due_date) },
      ]} />
      <TicketOrigin ticket={ticket} />
    </aside>
  );
}
