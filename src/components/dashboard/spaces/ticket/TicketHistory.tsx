import { TicketSection } from "@/components/dashboard/spaces/ticket/TicketSection";
import { ActivityTimeline } from "@/components/dashboard/ui/ActivityTimeline";
import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { TICKET_CHANGE, TICKET_CHANGE_OTHER, TICKET_COPY as COPY } from "@/constants/spaces";
import type { Ticket } from "@/types/space";
import { personKey } from "@/utils/person";
import { ticketWhen } from "@/utils/ticketTime";

/** Who changed what, newest first. */
export function TicketHistory({ ticket }: { ticket: Ticket }) {
  const entries = ticket.history.map(({ id, actor, field, before, after, created_at }) => ({
    id: String(id),
    title: (
      <WithFace name={actor.name} who={personKey({ email: actor.email, userId: actor.user_id })} size="xs">
        {actor.name} <span className="font-normal text-wt-text-muted [overflow-wrap:anywhere]">{TICKET_CHANGE[field]?.(before, after) ?? TICKET_CHANGE_OTHER}</span>
        <span className="block text-xs font-normal text-wt-text-muted">{ticketWhen(created_at)}</span>
      </WithFace>
    ),
  }));
  return <TicketSection title={COPY.history}><ActivityTimeline label={COPY.history} entries={entries} /></TicketSection>;
}
