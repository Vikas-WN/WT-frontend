import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { PriorityMark, StatusMark } from "@/components/dashboard/spaces/TicketMarks";
import { WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { TICKET_COPY as COPY } from "@/constants/spaces";
import { cn } from "@/lib/utils";
import type { Space, TicketCard } from "@/types/space";
import { compareApiDates, formatApiDateDisplay, todayApiDate } from "@/utils/apiDate";
import { personKey } from "@/utils/person";
import { ticketName } from "@/utils/spaces";

const CELL = "px-4 md:table-cell md:py-2.5";

/** A line of the list. On a phone its parts stand in two rows instead of columns. */
export function TicketRow({ space, ticket, onOpen }: { space: Space; ticket: TicketCard; onOpen: (number: number) => void }) {
  const status = space.statuses.find((one) => one.id === ticket.status_id);
  const late = ticket.due_date !== null && status?.category !== "DONE" && compareApiDates(ticket.due_date, todayApiDate()) < 0;
  return (
    <tr className="flex flex-wrap items-center gap-y-2 py-3 hover:bg-wt-surface-2 md:table-row md:py-0">
      <td className={cn(CELL, "w-full md:w-auto")}>
        <button type="button" onClick={() => onOpen(ticket.number)} className="flex w-full items-start gap-2 rounded text-left outline-none hover:underline focus-visible:ring-2 focus-visible:ring-wt-brand">
          <WorkTypeIcon type={space.work_types.find((type) => type.id === ticket.work_type_id)} className="mt-0.5" />
          <span className="min-w-0">
            <span className="block font-medium text-wt-text [overflow-wrap:anywhere]">{ticket.title}</span>
            <span className="block text-xs text-wt-text-muted">{ticketName(space.key, ticket.number)}{ticket.parent ? ` · ${ticket.parent.title}` : ""}</span>
          </span>
        </button>
      </td>
      <td className={CELL}><StatusMark status={status} /></td>
      <td className={CELL}><PriorityMark symbol={space.priority_icons?.[ticket.priority]} priority={ticket.priority} /></td>
      <td className={CELL}>
        {ticket.assignee
          ? <WithFace name={ticket.assignee.name} who={personKey({ email: ticket.assignee.email, userId: ticket.assignee.user_id })} size="xs" className="whitespace-nowrap"><SpaceName person={ticket.assignee} /></WithFace>
          : <span className="text-wt-text-muted">{COPY.nobody}</span>}
      </td>
      <td className={cn(CELL, "whitespace-nowrap tabular-nums", late ? "font-medium text-wt-danger" : "text-wt-text-muted", !ticket.due_date && "hidden")}>{ticket.due_date ? formatApiDateDisplay(ticket.due_date) : "—"}</td>
    </tr>
  );
}
