"use client";

import { ApiDateField, SelectField } from "@/components/dashboard/ui/forms";
import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { PriorityMark, StatusMark } from "@/components/dashboard/spaces/TicketMarks";
import { Button } from "@/components/ui/button";
import { PRIORITY_OPTIONS, TICKET_COPY as COPY } from "@/constants/spaces";
import { useEpics, type ChangeTicket } from "@/hooks/spaces/useTickets";
import { spaceService } from "@/services/space.service";
import type { Space, Ticket, TicketChanges, TicketPriority } from "@/types/space";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { personKey } from "@/utils/person";
import { mayMove } from "@/utils/spaces";
import { ticketWhen } from "@/utils/ticketTime";

/** Who, when, how urgent and how far. Each field saves as soon as it changes. */
export function TicketFields({ space, ticket, canWrite, change }: { space: Space; ticket: Ticket; canWrite: boolean; change: ChangeTicket }) {
  const epics = useEpics(space);
  const level = space.work_types.find((type) => type.id === ticket.work_type_id)?.level;
  const set = (changes: TicketChanges) => change.mutate((version) => spaceService.updateTicket(space.key, ticket.number, version, changes));

  const people = (
    <div className="space-y-2 text-sm">
      <p className="text-xs font-medium text-wt-text-muted">{COPY.reporter}</p>
      <WithFace name={ticket.reporter.name} who={personKey({ email: ticket.reporter.email, userId: ticket.reporter.user_id })} size="xs">{ticket.reporter.name}</WithFace>
      <p className="text-xs text-wt-text-muted">{COPY.createdAt(ticketWhen(ticket.created_at))}</p>
      <p className="text-xs text-wt-text-muted">{COPY.updated(ticketWhen(ticket.updated_at))}</p>
    </div>
  );

  if (!canWrite) {
    return (
      <aside className="space-y-3 text-sm text-wt-text">
        <StatusMark status={space.statuses.find((status) => status.id === ticket.status_id)} />
        <PriorityMark symbol={space.priority_icons?.[ticket.priority]} priority={ticket.priority} long />
        {ticket.assignee ? <WithFace name={ticket.assignee.name} who={personKey({ email: ticket.assignee.email, userId: ticket.assignee.user_id })} size="xs">{ticket.assignee.name}</WithFace> : <p>{COPY.nobody}</p>}
        {ticket.parent ? <p>{COPY.partOf}: {ticket.parent.title}</p> : null}
        {ticket.due_date ? <p>{COPY.due}: {formatApiDateDisplay(ticket.due_date)}</p> : null}
        {people}
      </aside>
    );
  }

  const assignees = space.members.filter((person) => person.role !== "VIEWER" || person.user_id === ticket.assignee?.user_id);
  const parents = epics.data?.map((epic) => ({ value: String(epic.number), label: epic.title })) ?? [];
  // An older epic may not be among the newest ones that were fetched.
  if (ticket.parent && !parents.some((one) => one.value === String(ticket.parent?.number))) parents.unshift({ value: String(ticket.parent.number), label: ticket.parent.title });

  return (
    <aside className="space-y-4">
      <SelectField label={COPY.status} value={String(ticket.status_id)} clearSelectionOnEmptyInput={false} onChange={(id) => { if (id) set({ status_id: Number(id) }); }} options={space.statuses.filter((status) => mayMove(space, ticket.status_id, status.id)).map((status) => ({ value: String(status.id), label: status.name }))} />
      <div className="space-y-1">
        <SelectField label={COPY.assignee} value={String(ticket.assignee?.user_id ?? "")} placeholder={COPY.nobody} onChange={(id) => set({ assignee_id: id ? Number(id) : null })} options={assignees.map((person) => ({ value: String(person.user_id), label: person.name }))} />
        <div className="flex items-center gap-2">
          {ticket.assignee ? <PersonFace name={ticket.assignee.name} who={personKey({ email: ticket.assignee.email, userId: ticket.assignee.user_id })} size="xs" /> : null}
          {ticket.assignee?.user_id !== space.me ? <Button variant="link" size="sm" className="px-0" onClick={() => set({ assignee_id: space.me })}>{COPY.giveToMe}</Button> : null}
        </div>
      </div>
      <SelectField label={COPY.priority} value={ticket.priority} clearSelectionOnEmptyInput={false} onChange={(priority) => { if (priority) set({ priority: priority as TicketPriority }); }} options={PRIORITY_OPTIONS} />
      <SelectField label={COPY.type} value={String(ticket.work_type_id)} clearSelectionOnEmptyInput={false} onChange={(id) => { if (id) set({ work_type_id: Number(id) }); }} options={space.work_types.filter((type) => type.level === level).map((type) => ({ value: String(type.id), label: type.name }))} />
      {level === "STANDARD" ? <SelectField label={COPY.parent} value={String(ticket.parent?.number ?? "")} placeholder={COPY.noParent} onChange={(number) => set({ parent: number ? Number(number) : null })} options={parents} /> : null}
      <ApiDateField label={COPY.start} value={ticket.start_date ?? ""} max={ticket.due_date ?? undefined} onChange={(date) => set({ start_date: date || null })} />
      <ApiDateField label={COPY.due} value={ticket.due_date ?? ""} min={ticket.start_date ?? undefined} onChange={(date) => set({ due_date: date || null })} />
      {people}
    </aside>
  );
}
