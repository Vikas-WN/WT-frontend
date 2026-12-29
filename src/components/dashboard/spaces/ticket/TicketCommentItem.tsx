"use client";

import { useState } from "react";

import { ChatMarkdown } from "@/components/dashboard/chat/ChatMarkdown";
import { SpaceFace } from "@/components/dashboard/spaces/SpaceFace";
import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { AudienceChoice, AudienceMark } from "@/components/dashboard/spaces/ticket/Audience";
import { TicketTextBox } from "@/components/dashboard/spaces/ticket/TicketTextBox";
import { Button } from "@/components/ui/button";
import { TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import type { SpacePerson, TicketComment } from "@/types/space";
import type { DraftKey } from "@/utils/ticketDrafts";
import { ticketWhen } from "@/utils/ticketTime";

interface Props {
  comment: TicketComment;
  draft: DraftKey;
  people: readonly SpacePerson[];
  /** The client can come into this space, so it matters who reads what. */
  withClient: boolean;
  mine: boolean;
  mayRemove: boolean;
  editing: boolean;
  busy: boolean;
  onEdit: (on: boolean) => void;
  onRemove: () => void;
  onSave: (body: string, teamOnly: boolean) => void;
}

export function TicketCommentItem({ comment, draft, people, withClient, mine, mayRemove, editing, busy, onEdit, onRemove, onSave }: Props) {
  const { author } = comment;
  // Who the comment is for while it is being changed; null: as it was.
  const [chosen, setChosen] = useState<boolean | null>(null);
  const teamOnly = chosen ?? comment.team_only;
  return (
    <li className="flex gap-3">
      <SpaceFace person={author} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium text-wt-text"><SpaceName person={author} /></span>{" "}
          <span className="text-xs text-wt-text-muted">{ticketWhen(comment.created_at)}{comment.edited_at ? ` · ${COPY.edited}` : ""}</span>{" "}
          {withClient && !author.client ? <AudienceMark teamOnly={comment.team_only} /> : null}
        </p>
        {editing
          ? <TicketTextBox draft={draft} label={COPY.commentHint} people={people} initial={comment.body} limit={TICKET_LIMITS.comment} choice={withClient ? <AudienceChoice teamOnly={teamOnly} onChange={setChosen} /> : null} busy={busy} onSave={(body) => { onSave(body, teamOnly); setChosen(null); }} onCancel={() => { setChosen(null); onEdit(false); }} />
          : <ChatMarkdown body={comment.body} className="text-sm text-wt-text" />}
        {!editing && (mine || mayRemove) ? (
          <p className="-ml-2 mt-0.5 flex gap-1">
            {mine ? <Button variant="ghost" size="xs" onClick={() => onEdit(true)}>{COPY.edit}</Button> : null}
            {mayRemove ? <Button variant="ghost" size="xs" onClick={onRemove}>{COPY.remove}</Button> : null}
          </p>
        ) : null}
      </div>
    </li>
  );
}
