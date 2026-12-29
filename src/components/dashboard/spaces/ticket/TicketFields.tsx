"use client";

import { MemberPicker } from "@/components/dashboard/spaces/MemberPicker";
import { EstimateField } from "@/components/dashboard/spaces/ticket/EstimateField";
import { Field } from "@/components/dashboard/spaces/ticket/Field";
import { TicketFactList, TicketOrigin } from "@/components/dashboard/spaces/ticket/TicketFacts";
import { ApiDateField, SelectField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { PRIORITY_OPTIONS, SPRINT_COPY, TICKET_COPY as COPY } from "@/constants/spaces";
import { useEpics, type ChangeTicket } from "@/hooks/spaces/useTickets";
import { spaceService } from "@/services/space.service";
import type { Space, Ticket, TicketChanges, TicketPriority } from "@/types/space";
import { mayMove } from "@/utils/spaces";
import { openSprints } from "@/utils/sprints";

/** Puts what the ticket has now in front when it is not among the choices: an older epic, or a sprint that has ended. */
function withCurrent(options: { value: string; label: string }[], current: { value: string; label: string } | null) {
  return current && !options.some((one) => one.value === current.value) ? [current, ...options] : options;
}

/** Who, when, how urgent and how far. Each field saves as soon as it changes. */
export function TicketFields({ space, ticket, canWrite, mayEdit, change }: { space: Space; ticket: Ticket; canWrite: boolean; mayEdit: boolean; change: ChangeTicket }) {
  const epics = useEpics(space);
  const level = space.work_types.find((type) => type.id === ticket.work_type_id)?.level;
  const set = (changes: TicketChanges) => change.mutate((version) => spaceService.updateTicket(space.key, ticket.number, version, changes));
  const status = <SelectField label={COPY.status} value={String(ticket.status_id)} clearSelectionOnEmptyInput={false} onChange={(id) => { if (id) set({ status_id: Number(id) }); }} options={space.statuses.filter((one) => mayMove(space, ticket.status_id, one.id)).map((one) => ({ value: String(one.id), label: one.name }))} />;
  if (!mayEdit) return <TicketFactList space={space} ticket={ticket} status={canWrite ? status : undefined} />;

  const sprint = space.sprints.find((one) => one.id === ticket.sprint_id);
  const sprints = withCurrent(openSprints(space.sprints).map((one) => ({ value: String(one.id), label: one.name })), sprint ? { value: String(sprint.id), label: sprint.name } : null);
  const parents = withCurrent(epics.data?.map((epic) => ({ value: String(epic.number), label: epic.title })) ?? [], ticket.parent ? { value: String(ticket.parent.number), label: ticket.parent.title } : null);

  return (
    <aside aria-label={COPY.details} className="space-y-4">
      {status}
      <Field label={COPY.assignee}>
        <MemberPicker space={space} label={COPY.assignee} value={ticket.assignee} onChange={(person) => set({ assignee_id: person?.user_id ?? null })} />
        {ticket.assignee?.user_id !== space.me ? <Button variant="link" size="sm" className="h-auto px-0" onClick={() => set({ assignee_id: space.me })}>{COPY.giveToMe}</Button> : null}
      </Field>
      <SelectField label={COPY.priority} value={ticket.priority} clearSelectionOnEmptyInput={false} onChange={(priority) => { if (priority) set({ priority: priority as TicketPriority }); }} options={PRIORITY_OPTIONS} />
      {level === "STANDARD" ? (
        <>
          {space.as_client ? null : <><SelectField label={SPRINT_COPY.field} value={String(ticket.sprint_id ?? "")} placeholder={SPRINT_COPY.none} onChange={(id) => set({ sprint_id: id ? Number(id) : null })} options={sprints} />
          <EstimateField value={ticket.estimate} onChange={(estimate) => set({ estimate })} /></>}
          <SelectField label={COPY.parent} value={String(ticket.parent?.number ?? "")} placeholder={COPY.noParent} onChange={(number) => set({ parent: number ? Number(number) : null })} options={parents} />
        </>
      ) : null}
      <SelectField label={COPY.type} value={String(ticket.work_type_id)} clearSelectionOnEmptyInput={false} onChange={(id) => { if (id) set({ work_type_id: Number(id) }); }} options={space.work_types.filter((type) => type.level === level).map((type) => ({ value: String(type.id), label: type.name }))} />
      <ApiDateField label={COPY.start} value={ticket.start_date ?? ""} max={ticket.due_date ?? undefined} onChange={(date) => set({ start_date: date || null })} />
      <ApiDateField label={COPY.due} value={ticket.due_date ?? ""} min={ticket.start_date ?? undefined} onChange={(date) => set({ due_date: date || null })} />
      <TicketOrigin ticket={ticket} />
    </aside>
  );
}
