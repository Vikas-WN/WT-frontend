"use client";

import { useState } from "react";

import { ChatMarkdown } from "@/components/dashboard/chat/ChatMarkdown";
import { TicketSection } from "@/components/dashboard/spaces/ticket/TicketSection";
import { TicketTextBox } from "@/components/dashboard/spaces/ticket/TicketTextBox";
import { Button } from "@/components/ui/button";
import { TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import type { ChangeTicket } from "@/hooks/spaces/useTickets";
import { spaceService } from "@/services/space.service";
import type { Space, Ticket } from "@/types/space";
import { draftKey, dropDraft, readDraft } from "@/utils/ticketDrafts";

export function TicketDescription({ space, ticket, canWrite, change }: { space: Space; ticket: Ticket; canWrite: boolean; change: ChangeTicket }) {
  const draft = draftKey(space.me, space.key, ticket.number, "description");
  // UI state: whether the text is being changed. A draft from before opens the box again.
  const [editing, setEditing] = useState(() => canWrite && readDraft(draft) !== undefined);
  const save = (description: string) =>
    change.mutate((version) => spaceService.updateTicket(space.key, ticket.number, version, { description }), { onSuccess: () => { dropDraft(draft); setEditing(false); } });

  const edit = canWrite && !editing ? <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>{ticket.description ? COPY.editDescription : COPY.addDescription}</Button> : null;
  return (
    <TicketSection title={COPY.description} action={edit}>
      {editing ? <TicketTextBox draft={draft} label={COPY.descriptionHint} people={space.members} initial={ticket.description} limit={TICKET_LIMITS.description} mayBeEmpty busy={change.isPending} onSave={save} onCancel={() => setEditing(false)} /> : null}
      {!editing && ticket.description ? <ChatMarkdown body={ticket.description} className="text-sm text-wt-text" /> : null}
      {!editing && !ticket.description ? <p className="text-sm text-wt-text-muted">{COPY.noDescription}</p> : null}
    </TicketSection>
  );
}
