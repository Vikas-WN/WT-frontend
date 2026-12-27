"use client";

import { useRef, useState } from "react";

import { CHAT_COPY as COPY, CHAT_LIMITS } from "@/constants/chat";
import { useChatEditor } from "@/hooks/chat/useChatEditor";
import { notifyError } from "@/lib/notify";
import { applySlashCommand, validateChatFile } from "@/utils/chatFiles";
import { markdownOf } from "@/utils/chatFormatting";
import { escapeText } from "@/utils/chatMarkdown/inlineToMarkdown";

/** Pictures pasted from the clipboard may have no name. */
const named = (file: File) => (file.name ? file : new File([file], `pasted-image.${file.type.split("/")[1] || "png"}`, { type: file.type }));

/** Writing a new message: the text, the file waiting to be sent, and sending them. */
export function useChatComposer({ conversationId, to, onSend }: { conversationId: number; to: string; onSend: (body: string, file: File | null) => Promise<boolean> }) {
  // UI state: the file waiting to be sent, and whether a send is under way.
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  // Known at once, so a double Enter cannot send twice.
  const busy = useRef(false);

  const text = useChatEditor({
    conversationId,
    label: file ? COPY.captionPlaceholder : COPY.composerPlaceholder(to),
    withShortcuts: true,
    onSubmit: () => void submit(),
    onFile: (pasted) => choose(named(pasted)),
  });
  const { editor, markdown } = text;
  const limit = file ? CHAT_LIMITS.maxCaption : CHAT_LIMITS.maxMessage;

  function choose(candidate: File | null | undefined) {
    if (!candidate) return;
    const problem = validateChatFile(candidate);
    if (problem) {
      notifyError(problem);
      return;
    }
    setFile(candidate);
    editor.commands.focus();
  }

  async function submit() {
    const written = markdownOf(editor);
    if ((!written && !file) || written.length > limit || busy.current) return;
    const draft = editor.getJSON();
    busy.current = true;
    setSending(true);
    editor.commands.clearContent(true);
    setFile(null);
    const sent = await onSend(file ? written : applySlashCommand(written, escapeText), file);
    busy.current = false;
    setSending(false);
    if (sent || editor.isDestroyed) return;
    // Give everything back, in front of anything typed meanwhile, so nothing is lost.
    if (editor.isEmpty) editor.commands.setContent(draft, { emitUpdate: true });
    else editor.commands.insertContentAt(0, draft.content ?? []);
    setFile((current) => current ?? file);
    editor.commands.focus("end");
  }

  return { ...text, file, limit, choose, removeFile: () => setFile(null), submit, canSend: Boolean(markdown || file) && markdown.length <= limit && !sending };
}
