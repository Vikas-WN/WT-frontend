"use client";

import { Toolbar } from "@base-ui/react/toolbar";
import { useEditorState, type Editor } from "@tiptap/react";
import { Bold, Code, Italic, Link2, List, ListOrdered, Minus, SquareCode, Strikethrough, TextQuote, Underline, type LucideIcon } from "lucide-react";
import { Fragment } from "react";

import { ComposerButton } from "@/components/dashboard/chat/composer/ComposerButton";
import { TextStyleMenu } from "@/components/dashboard/chat/composer/TextStyleMenu";
import { CHAT_COMPOSER_COPY as COPY, CHAT_FORMATS, type ChatFormatId } from "@/constants/chatComposer";
import { applyFormat, setTextLevel, textLevelOf } from "@/utils/chatFormatting";

const ICONS: Record<ChatFormatId, LucideIcon> = {
  bold: Bold,
  italic: Italic,
  underline: Underline,
  strike: Strikethrough,
  link: Link2,
  orderedList: ListOrdered,
  bulletList: List,
  blockquote: TextQuote,
  code: Code,
  codeBlock: SquareCode,
  divider: Minus,
};

/** The row above the text box. What applies where the cursor is, is highlighted; the arrow keys move between the buttons. */
export function FormattingToolbar({ editor, onLink }: { editor: Editor; onLink: () => void }) {
  const { level, active } = useEditorState({
    editor,
    selector: ({ editor: now }) => ({ level: textLevelOf(now), active: CHAT_FORMATS.filter((f) => f.id !== "divider" && now.isActive(f.id)).map((f) => f.id as string) }),
  });
  return (
    <Toolbar.Root aria-label={COPY.toolbar} className="flex items-center gap-0.5 overflow-x-auto border-b border-wt-border px-1.5 py-1 [scrollbar-width:none]">
      <TextStyleMenu level={level} onPick={(next) => setTextLevel(editor, next)} />
      {CHAT_FORMATS.map((format) => (
        <Fragment key={format.id}>
          {"group" in format ? <Toolbar.Separator className="mx-0.5 h-5 w-px shrink-0 bg-wt-border" /> : null}
          <Toolbar.Button
            render={
              <ComposerButton
                icon={ICONS[format.id]}
                label={format.label}
                keys={format.keys}
                active={format.id === "divider" ? undefined : active.includes(format.id)}
                onClick={() => (format.id === "link" ? onLink() : applyFormat(editor, format.id))}
              />
            }
          />
        </Fragment>
      ))}
    </Toolbar.Root>
  );
}
