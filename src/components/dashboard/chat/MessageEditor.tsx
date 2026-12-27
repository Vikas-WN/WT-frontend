"use client";

import { ComposerActions } from "@/components/dashboard/chat/composer/ComposerActions";
import { RichTextBox } from "@/components/dashboard/chat/composer/RichTextBox";
import { Button } from "@/components/ui/button";
import { CHAT_COPY, CHAT_LIMITS } from "@/constants/chat";
import { CHAT_COMPOSER_COPY as COPY } from "@/constants/chatComposer";
import { useChatEditor } from "@/hooks/chat/useChatEditor";
import { useShowFormatting } from "@/hooks/chat/useShowFormatting";
import { markdownOf } from "@/utils/chatFormatting";

interface Props {
  conversationId: number;
  body: string;
  /** Resolves false when the change could not be saved. */
  onSave: (body: string) => Promise<boolean>;
  onClose: () => void;
}

/** Changing a message that was sent, in the same box it was written in. Enter saves, Escape leaves it as it was. */
export function MessageEditor({ conversationId, body, onSave, onClose }: Props) {
  const text = useChatEditor({ conversationId, label: CHAT_COPY.edit, initial: body, onSubmit: () => void save(), onCancel: onClose });
  const [showFormatting, toggleFormatting] = useShowFormatting();
  const { editor, markdown } = text;

  async function save() {
    const written = markdownOf(editor);
    if (written.length > CHAT_LIMITS.maxMessage) return;
    if (!written || written === body || (await onSave(written))) onClose();
  }

  return (
    <div className="mt-1">
      <RichTextBox text={text} showFormatting={showFormatting} limit={CHAT_LIMITS.maxMessage} nearLimit={CHAT_LIMITS.nearLimit}>
        <div className="flex flex-wrap items-center gap-1 px-1.5 pb-1.5">
          <ComposerActions editor={editor} showFormatting={showFormatting} onToggleFormatting={toggleFormatting} />
          <Button type="button" size="sm" variant="ghost" onClick={onClose}>
            {COPY.cancel}
          </Button>
          <Button type="button" size="sm" variant="brand" onClick={() => void save()} disabled={!markdown || markdown.length > CHAT_LIMITS.maxMessage}>
            {COPY.save}
          </Button>
        </div>
      </RichTextBox>
    </div>
  );
}
