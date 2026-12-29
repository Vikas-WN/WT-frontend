import { ChatMarkdown } from "@/components/dashboard/chat/ChatMarkdown";
import { SpaceName } from "@/components/dashboard/spaces/SpaceName";
import { TicketTextBox } from "@/components/dashboard/spaces/ticket/TicketTextBox";
import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { Button } from "@/components/ui/button";
import { TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import type { SpacePerson, TicketComment } from "@/types/space";
import { personKey } from "@/utils/person";
import type { DraftKey } from "@/utils/ticketDrafts";
import { ticketWhen } from "@/utils/ticketTime";

interface Props {
  comment: TicketComment;
  draft: DraftKey;
  people: readonly SpacePerson[];
  mine: boolean;
  mayRemove: boolean;
  editing: boolean;
  busy: boolean;
  onEdit: (on: boolean) => void;
  onRemove: () => void;
  onSave: (body: string) => void;
}

export function TicketCommentItem({ comment, draft, people, mine, mayRemove, editing, busy, onEdit, onRemove, onSave }: Props) {
  const { author } = comment;
  return (
    <li className="flex gap-3">
      <PersonFace name={author.name} who={personKey({ email: author.email, userId: author.user_id })} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium text-wt-text"><SpaceName person={author} /></span>{" "}
          <span className="text-xs text-wt-text-muted">{ticketWhen(comment.created_at)}{comment.edited_at ? ` · ${COPY.edited}` : ""}</span>
        </p>
        {editing
          ? <TicketTextBox draft={draft} label={COPY.commentHint} people={people} initial={comment.body} limit={TICKET_LIMITS.comment} busy={busy} onSave={onSave} onCancel={() => onEdit(false)} />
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
