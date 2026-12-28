"use client";

import { Paperclip, SendHorizonal, X } from "lucide-react";
import { useRef, useState } from "react";

import { ComposerActions } from "@/components/dashboard/chat/composer/ComposerActions";
import { ComposerButton } from "@/components/dashboard/chat/composer/ComposerButton";
import { RichTextBox } from "@/components/dashboard/chat/composer/RichTextBox";
import { CHAT_COPY as COPY, CHAT_LIMITS } from "@/constants/chat";
import { CHAT_COMPOSER_COPY } from "@/constants/chatComposer";
import { useChatComposer } from "@/hooks/chat/useChatComposer";
import { useShowFormatting } from "@/hooks/chat/useShowFormatting";
import { cn } from "@/lib/utils";
import { CHAT_FILE_ACCEPT, formatBytes } from "@/utils/chatFiles";

interface Props {
  conversationId: number;
  to: string;
  /** Sends the text as Markdown (and the file, if one is attached). Resolves false when it could not be sent. */
  onSend: (body: string, file: File | null) => Promise<boolean>;
}

function FileToSend({ file, onRemove }: { file: File; onRemove: () => void }) {
  return (
    <div className="mb-2 flex items-center gap-3 rounded-md border border-wt-border px-3 py-2">
      <Paperclip className="size-4 shrink-0 text-wt-text-muted" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-wt-text">{file.name || COPY.pastedImage}</span>
        <span className="block text-xs text-wt-text-muted">{formatBytes(file.size)}</span>
      </span>
      <button type="button" onClick={onRemove} aria-label={COPY.removeFile} className="grid size-7 place-items-center rounded-md text-wt-text-muted hover:bg-wt-surface-3">
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}

/**
 * The box you type in: Enter sends, Shift+Enter adds a line, with formatting as you type. Attach a file with the plus, by
 * dropping it on the box, or by pasting a picture; the text then becomes its caption.
 */
export function ChatComposer({ conversationId, to, onSend }: Props) {
  const composer = useChatComposer({ conversationId, to, onSend });
  const [showFormatting, toggleFormatting] = useShowFormatting();
  // UI state: whether a file is being dragged over the box.
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  return (
    <div
      className={cn("border-t border-wt-border bg-wt-surface-1 px-4 py-3 max-md:px-2 max-md:pb-[max(0.5rem,env(safe-area-inset-bottom))]", dragging && "bg-wt-brand-soft")}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        setDragging(false);
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        composer.choose(e.dataTransfer.files[0]);
      }}
    >
      {composer.file ? <FileToSend file={composer.file} onRemove={composer.removeFile} /> : null}
      <input
        ref={picker}
        type="file"
        accept={CHAT_FILE_ACCEPT}
        hidden
        onChange={(e) => {
          composer.choose(e.target.files?.[0]);
          e.target.value = ""; // so picking the same file again still fires
        }}
      />
      <RichTextBox text={composer} showFormatting={showFormatting} limit={composer.limit} nearLimit={CHAT_LIMITS.nearLimit}>
        <div className="flex items-center gap-1 px-1.5 pb-1.5">
          <ComposerActions
            editor={composer.editor}
            showFormatting={showFormatting}
            onToggleFormatting={toggleFormatting}
            onAttach={() => picker.current?.click()}
            shortcuts={composer.shortcuts}
          />
          <ComposerButton
            icon={SendHorizonal}
            label={CHAT_COMPOSER_COPY.send}
            keys="Enter"
            disabled={!composer.canSend}
            onClick={() => void composer.submit()}
            className="bg-wt-brand text-wt-brand-text hover:bg-wt-brand-hover hover:text-wt-brand-text"
          />
        </div>
      </RichTextBox>
    </div>
  );
}
