"use client";

import { useEffect, useState, type ReactNode } from "react";

import { ComposerActions } from "@/components/dashboard/chat/composer/ComposerActions";
import { RichTextBox } from "@/components/dashboard/chat/composer/RichTextBox";
import { Button } from "@/components/ui/button";
import { TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import { useChatEditor } from "@/hooks/chat/useChatEditor";
import { useShowFormatting } from "@/hooks/chat/useShowFormatting";
import type { SpacePerson } from "@/types/space";
import { markdownOf } from "@/utils/chatFormatting";
import { dropDraft, keepDraft, readDraft, type DraftKey } from "@/utils/ticketDrafts";

interface Props {
  label: string;
  /** Under this name the text is kept until it is saved or cancelled. */
  draft: DraftKey;
  people: readonly SpacePerson[];
  initial?: string;
  limit: number;
  saveLabel?: string;
  busy?: boolean;
  /** A description may be emptied; a comment may not. */
  mayBeEmpty?: boolean;
  /** Something to choose before saving, above the text. */
  choice?: ReactNode;
  onSave: (body: string) => void;
  onCancel: () => void;
}

/** The text box of chat for a description or a comment: formatting, and "@" for the people of the space. */
export function TicketTextBox({ label, draft, people, initial, limit, saveLabel = COPY.save, busy = false, mayBeEmpty = false, choice, onSave, onCancel }: Props) {
  const mentionable = people.map((person) => ({ user_id: person.user_id, name: person.name, department: null }));
  const text = useChatEditor({ conversationId: null, people: mentionable, longText: true, label, initial: readDraft(draft) ?? initial, onSubmit: save, onCancel: leave });
  const [showFormatting, toggleFormatting] = useShowFormatting();
  const { editor, markdown } = text;
  const wrong = (!markdown && !mayBeEmpty) || markdown.length > limit;

  // The text before anything was typed, as the editor writes it: it may spell the same Markdown a little differently.
  const [saved] = useState(() => (readDraft(draft) === undefined ? markdown : initial));

  // The editor lives outside React: what is typed is copied out of it, so a closed panel loses nothing.
  useEffect(() => keepDraft(draft, markdown, saved), [draft, markdown, saved]);

  /** Escape closes the box only while nothing would be lost. */
  function leave() {
    if (!markdownOf(editor) || markdownOf(editor) === saved) cancel();
  }
  function cancel() {
    dropDraft(draft);
    onCancel();
  }
  function save() {
    const written = markdownOf(editor);
    if (busy || (!written && !mayBeEmpty) || written.length > limit) return;
    onSave(written);
  }

  return (
    // Escape belongs to the text box: the panel around it stays open.
    <div onKeyDown={(event) => { if (event.key === "Escape") event.stopPropagation(); }}>
      {choice ? <div className="mb-2">{choice}</div> : null}
      <RichTextBox text={text} showFormatting={showFormatting} limit={limit} nearLimit={TICKET_LIMITS.nearLimit}>
        <div className="flex flex-wrap items-center gap-1 px-1.5 pb-1.5">
          <ComposerActions editor={editor} showFormatting={showFormatting} onToggleFormatting={toggleFormatting} />
          <Button type="button" size="sm" variant="ghost" onClick={cancel}>{COPY.cancel}</Button>
          <Button type="button" size="sm" variant="brand" disabled={wrong || busy} onClick={save}>{saveLabel}</Button>
        </div>
      </RichTextBox>
    </div>
  );
}
