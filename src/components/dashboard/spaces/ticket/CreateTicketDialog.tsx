"use client";

import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { ApiDateField, InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { PRIORITY_OPTIONS, TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import type { TicketStart } from "@/hooks/spaces/useSpacePage";
import { useCreateTicket, useEpics } from "@/hooks/spaces/useTickets";
import { showSuccessToast } from "@/lib/toast";
import type { Space, TicketPriority } from "@/types/space";
import { ticketName } from "@/utils/spaces";

export function CreateTicketDialog({ space, start, onClose, onOpen }: { space: Space; start: TicketStart; onClose: () => void; onOpen: (number: number) => void }) {
  const create = useCreateTicket(space.key);
  const epics = useEpics(space);
  // Under an epic goes a ticket, under a ticket a subtask; otherwise a ticket or an epic.
  const types = space.work_types.filter((type) => (start.subtask ? type.level === "SUBTASK" : type.level === "STANDARD" || (type.level === "EPIC" && !start.parent)));
  const first = types.find((type) => type.icon === "task") ?? types[0];
  // The form as typed, until it is sent.
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [typeId, setTypeId] = useState(String(first?.id ?? ""));
  const [priority, setPriority] = useState<TicketPriority>("P3");
  const [assignee, setAssignee] = useState("");
  const [epic, setEpic] = useState(start.subtask ? "" : String(start.parent ?? ""));
  const [due, setDue] = useState("");
  const isEpic = types.find((type) => String(type.id) === typeId)?.level === "EPIC";

  function parent(): number | null {
    if (start.subtask) return start.parent ?? null;
    return isEpic || !epic ? null : Number(epic);
  }

  function send() {
    create.mutate(
      { title: title.trim(), description: description.trim(), work_type_id: Number(typeId), status_id: start.status, priority, assignee_id: assignee ? Number(assignee) : null, parent: parent(), due_date: due || null },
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
          <SelectField label={COPY.assignee} value={assignee} placeholder={COPY.nobody} onChange={setAssignee} options={space.members.filter((person) => person.role !== "VIEWER").map((person) => ({ value: String(person.user_id), label: person.name }))} />
          <ApiDateField label={COPY.due} value={due} onChange={setDue} />
          {!start.subtask && !isEpic && epics.data?.length ? <SelectField label={COPY.parent} value={epic} placeholder={COPY.noParent} onChange={setEpic} options={epics.data.map((one) => ({ value: String(one.number), label: one.title }))} /> : null}
        </div>
      </div>
    </WtFormDialog>
  );
}
