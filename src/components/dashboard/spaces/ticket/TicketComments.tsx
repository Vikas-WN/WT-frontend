"use client";

import { useState } from "react";

import { AudienceChoice } from "@/components/dashboard/spaces/ticket/Audience";
import { TicketCommentItem } from "@/components/dashboard/spaces/ticket/TicketCommentItem";
import { TicketTextBox } from "@/components/dashboard/spaces/ticket/TicketTextBox";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import type { ChangeTicket } from "@/hooks/spaces/useTickets";
import { spaceService } from "@/services/space.service";
import type { Space, Ticket } from "@/types/space";
import { draftKey, dropDraft, readDraft } from "@/utils/ticketDrafts";

export function TicketComments({ space, ticket, canWrite, change }: { space: Space; ticket: Ticket; canWrite: boolean; change: ChangeTicket }) {
  const { key } = space;
  const { number } = ticket;
  const draft = (box: string) => draftKey(space.me, key, number, box);
  const done = (box: string) => ({ onSuccess: () => { dropDraft(draft(box)); setTeamOnly(true); if (box === "new") setWriting(false); else setEditing(null); } });
  // UI state: whether a comment is being written, which one is changed, and which one waits for "Delete".
  const [writing, setWriting] = useState(() => canWrite && readDraft(draft("new")) !== undefined);
  const [editing, setEditing] = useState<number | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  // Who the new comment is for. Each one starts with the team, so that nothing reaches the client by accident.
  const [teamOnly, setTeamOnly] = useState(true);
  const withClient = space.clients_allowed && !space.as_client;

  return (
    <>
      {ticket.comment_list.length === 0 && !writing ? <p className="mb-3 text-sm text-wt-text-muted">{COPY.noComments}</p> : null}
      <ul className="space-y-4">
        {ticket.comment_list.map((comment) => (
          <TicketCommentItem
            key={comment.id}
            comment={comment}
            draft={draft(String(comment.id))}
            people={space.members}
            withClient={withClient}
            mine={canWrite && comment.author.user_id === space.me}
            mayRemove={canWrite && (comment.author.user_id === space.me || space.role === "ADMIN")}
            editing={editing === comment.id}
            busy={change.isPending}
            onEdit={(on) => setEditing(on ? comment.id : null)}
            onRemove={() => setRemoving(comment.id)}
            onSave={(body, forTeam) => change.mutate(() => spaceService.editComment(key, number, comment.id, body, forTeam), done(String(comment.id)))}
          />
        ))}
      </ul>
      {canWrite ? (
        <div className="mt-4">
          {writing
            ? <TicketTextBox draft={draft("new")} label={COPY.commentHint} people={space.members} limit={TICKET_LIMITS.comment} saveLabel={COPY.comment} choice={withClient ? <AudienceChoice teamOnly={teamOnly} onChange={setTeamOnly} /> : null} busy={change.isPending} onCancel={() => { setTeamOnly(true); setWriting(false); }} onSave={(body) => change.mutate(() => spaceService.addComment(key, number, body, teamOnly), done("new"))} />
            : <Button variant="outline" className="w-full justify-start font-normal text-wt-text-muted" onClick={() => setWriting(true)}>{COPY.commentHint}</Button>}
        </div>
      ) : null}
      <ConfirmDialog
        open={removing !== null}
        tone="danger"
        title={COPY.removeComment}
        description={COPY.removeCommentHint}
        confirmLabel={COPY.remove}
        loading={change.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => { if (removing !== null) change.mutate(() => spaceService.removeComment(key, number, removing), { onSettled: () => setRemoving(null) }); }}
      />
    </>
  );
}
