"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import { EditorContent } from "@tiptap/react";
import type { ReactNode } from "react";

import { FormattingToolbar } from "@/components/dashboard/chat/composer/FormattingToolbar";
import { LinkDialog } from "@/components/dashboard/chat/composer/LinkDialog";
import { SuggestionMenu } from "@/components/dashboard/chat/composer/SuggestionMenu";
import type { ChatEditorApi } from "@/hooks/chat/useChatEditor";
import { cn } from "@/lib/utils";
import { writeLink } from "@/utils/chatFormatting";

interface Props {
  text: ChatEditorApi;
  showFormatting: boolean;
  limit: number;
  /** The counter shows when this many characters are left. */
  nearLimit: number;
  /** The row under the text. */
  children: ReactNode;
}

/** The formatted text box: toolbar, text, and a row of buttons. Used to write a message and to edit one. */
export function RichTextBox({ text, showFormatting, limit, nearLimit, children }: Props) {
  const { editor, menu, markdown, focused, linkDraft, openLink, closeLink } = text;
  const length = markdown.length;
  return (
    <Tooltip.Provider delay={400}>
      <div className="min-w-0 rounded-xl border border-wt-border bg-wt-surface-1 focus-within:border-[var(--wt-brand)] focus-within:ring-2 focus-within:ring-[var(--wt-brand)]/20">
        {showFormatting ? <FormattingToolbar editor={editor} onLink={openLink} /> : null}
        <EditorContent editor={editor} />
        {children}
      </div>
      {length >= limit - nearLimit ? (
        <p role="status" className={cn("mt-1 text-right text-[11px]", length > limit ? "font-medium text-rose-600" : "text-wt-text-muted")}>
          {length} / {limit}
        </p>
      ) : null}
      <SuggestionMenu editor={editor} store={menu} focused={focused} />
      {linkDraft ? (
        <LinkDialog
          draft={linkDraft}
          onClose={() => {
            closeLink();
            editor.commands.focus();
          }}
          onSave={(label, href) => {
            closeLink();
            writeLink(editor, linkDraft, label, href);
          }}
        />
      ) : null}
    </Tooltip.Provider>
  );
}
