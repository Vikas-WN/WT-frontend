"use client";

import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { MemberPicker } from "@/components/dashboard/spaces/MemberPicker";
import { EstimateField } from "@/components/dashboard/spaces/ticket/EstimateField";
import { Field } from "@/components/dashboard/spaces/ticket/Field";
import { ApiDateField, InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { PRIORITY_OPTIONS, SPRINT_COPY, TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import type { TicketStart } from "@/hooks/spaces/useSpacePage";
import { useCreateTicket, useEpics } from "@/hooks/spaces/useTickets";
import { showSuccessToast } from "@/lib/toast";
import type { Space, SpacePerson, TicketPriority } from "@/types/space";
import { ticketName, usualType } from "@/utils/spaces";
import { openSprints } from "@/utils/sprints";

export function CreateTicketDialog({ space, start, onClose, onOpen }: { space: Space; start: TicketStart; onClose: () => void; onOpen: (number: number) => void }) {
  const create = useCreateTicket(space.key);
  const epics = useEpics(space);
  // Under an epic goes a ticket, under a ticket a subtask; otherwise a ticket or an epic.
  const types = space.work_types.filter((type) => (start.subtask ? type.level === "SUBTASK" : type.level === "STANDARD" || (type.level === "EPIC" && !start.parent)));
  const first = start.subtask ? types[0] : usualType(space) ?? types[0];
  // The form as typed, until it is sent.
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [typeId, setTypeId] = useState(String(first?.id ?? ""));
  const [priority, setPriority] = useState<TicketPriority>("P3");
  const [assignee, setAssignee] = useState<SpacePerson | null>(null);
  const [sprint, setSprint] = useState(String(start.sprint ?? ""));
  const [estimate, setEstimate] = useState<number | null>(null);
  const [epic, setEpic] = useState(start.subtask ? "" : String(start.parent ?? ""));
  const [due, setDue] = useState("");
  const level = types.find((type) => String(type.id) === typeId)?.level;
  const isEpic = level === "EPIC";
  // Sprints and estimates belong to the project's team.
  const planned = level === "STANDARD" && !space.as_client;
  const sprints = openSprints(space.sprints);

  function parent(): number | null {
    if (start.subtask) return start.parent ?? null;
    return isEpic || !epic ? null : Number(epic);
  }

  function send() {
    create.mutate(
      { title: title.trim(), description: description.trim(), work_type_id: Number(typeId), status_id: start.status, priority, assignee_id: assignee?.user_id ?? null, parent: parent(), due_date: due || null, ...(planned ? { sprint_id: sprint ? Number(sprint) : null, estimate } : null) },
      {
        onSuccess: (ticket) => {
          showSuccessToast(COPY.created(ticketName(space.key, ticket.number)));
          onClose();
          // From a ticket's panel you go on there; from the board you see what you made.
          if (!start.parent) onOpen(ticket.number);
        },
      }
    );
  }

  return (
    <WtFormDialog open title={start.subtask ? COPY.addSubtask : COPY.create} submitLabel={COPY.createAction} onClose={onClose} onSubmit={send} loading={create.isPending} submitDisabled={!title.trim() || !typeId} maxWidthClass="max-w-2xl">
      <div className="space-y-4">
        <InputField label={COPY.title} required value={title} onChange={(text) => setTitle(text.slice(0, TICKET_LIMITS.title))} placeholder={COPY.titleHint} />
        <TextAreaField label={COPY.description} rows={5} value={description} onChange={(text) => setDescription(text.slice(0, TICKET_LIMITS.description))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label={COPY.type} required value={typeId} clearSelectionOnEmptyInput={false} onChange={setTypeId} options={types.map((type) => ({ value: String(type.id), label: type.name }))} />
          <SelectField label={COPY.priority} value={priority} clearSelectionOnEmptyInput={false} onChange={(next) => { if (next) setPriority(next as TicketPriority); }} options={PRIORITY_OPTIONS} />
          <Field label={COPY.assignee}><MemberPicker space={space} label={COPY.assignee} value={assignee} onChange={setAssignee} /></Field>
          <ApiDateField label={COPY.due} value={due} onChange={setDue} />
          {!start.subtask && !isEpic && epics.data?.length ? <SelectField label={COPY.parent} value={epic} placeholder={COPY.noParent} onChange={setEpic} options={epics.data.map((one) => ({ value: String(one.number), label: one.title }))} /> : null}
          {planned && sprints.length > 0 ? <SelectField label={SPRINT_COPY.field} value={sprint} placeholder={SPRINT_COPY.none} onChange={setSprint} options={sprints.map((one) => ({ value: String(one.id), label: one.name }))} /> : null}
          {planned ? <EstimateField value={estimate} onChange={setEstimate} /> : null}
        </div>
      </div>
    </WtFormDialog>
  );
}
