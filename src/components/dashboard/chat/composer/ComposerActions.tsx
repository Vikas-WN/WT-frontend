"use client";

import type { Editor } from "@tiptap/react";
import { ALargeSmall, AtSign, Plus } from "lucide-react";

import { ComposerButton } from "@/components/dashboard/chat/composer/ComposerButton";
import { ShortcutMenu } from "@/components/dashboard/chat/composer/ShortcutMenu";
import { EmojiPicker } from "@/components/dashboard/chat/EmojiPicker";
import { CHAT_COPY } from "@/constants/chat";
import { CHAT_COMPOSER_COPY as COPY } from "@/constants/chatComposer";
import type { ChatEditorApi } from "@/hooks/chat/useChatEditor";
import { typeTrigger } from "@/utils/chatFormatting";

interface Props {
  editor: Editor;
  showFormatting: boolean;
  onToggleFormatting: () => void;
  /** Only while writing a new message. */
  onAttach?: () => void;
  shortcuts?: ChatEditorApi["shortcuts"];
}

/** The buttons under the text: attach, show or hide formatting, emoji, mention, shortcuts. */
export function ComposerActions({ editor, showFormatting, onToggleFormatting, onAttach, shortcuts }: Props) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-0.5">
      {onAttach ? <ComposerButton icon={Plus} label={CHAT_COPY.attach} onClick={onAttach} className="rounded-full bg-wt-surface-2" /> : null}
      <ComposerButton icon={ALargeSmall} label={showFormatting ? COPY.hideFormatting : COPY.showFormatting} active={showFormatting} onClick={onToggleFormatting} />
      <EmojiPicker onPick={(emoji) => editor.chain().focus().insertContent(emoji).run()} />
      <ComposerButton icon={AtSign} label={COPY.mention} keys="@" onClick={() => typeTrigger(editor, "@")} />
      {shortcuts ? (
        <ShortcutMenu
          pages={shortcuts.pages}
          commands={shortcuts.commands}
          onPick={(option) => {
            if (!shortcuts.openPage(option)) editor.chain().focus().insertContentAt(1, `${option.id} `).run();
          }}
        />
      ) : null}
    </div>
  );
}
