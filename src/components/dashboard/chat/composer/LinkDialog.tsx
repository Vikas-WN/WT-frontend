"use client";

import { useState, type KeyboardEvent } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { Input } from "@/components/ui/input";
import { RequiredMark } from "@/components/ui/required-mark";
import { CHAT_COMPOSER_COPY as COPY } from "@/constants/chatComposer";
import type { ChatLinkDraft } from "@/types/chat";
import { completeChatLink } from "@/utils/chatMarkdown/links";

interface Props {
  draft: ChatLinkDraft;
  onClose: () => void;
  /** An empty address removes the link. */
  onSave: (text: string, href: string) => void;
}

/** Add or change a link: its text and where it leads. */
export function LinkDialog({ draft, onClose, onSave }: Props) {
  // UI state: the two fields, and whether to say that the address is wrong (only after trying to save it).
  const [text, setText] = useState(draft.text);
  const [address, setAddress] = useState(draft.href);
  const [tried, setTried] = useState(false);
  const href = completeChatLink(address);

  function save() {
    if (href) onSave(text.trim() ? text : address.trim(), href);
    else setTried(true);
  }
  function saveOnEnter(e: KeyboardEvent) {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    save();
  }

  return (
    <WtFormDialog
      open
      title={draft.href ? COPY.editLink : COPY.addLink}
      onClose={onClose}
      onSubmit={save}
      submitLabel={COPY.save}
      submitDisabled={!address.trim()}
      secondaryAction={draft.href ? { label: COPY.removeLink, onClick: () => onSave(text, "") } : undefined}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-wt-text" htmlFor="chat-link-text">
            {COPY.linkText}
          </label>
          <Input id="chat-link-text" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={saveOnEnter} autoFocus={!draft.text} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-wt-text" htmlFor="chat-link-address">
            {COPY.linkAddress} <RequiredMark />
          </label>
          <Input
            id="chat-link-address"
            type="url"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyDown={saveOnEnter}
            placeholder={COPY.linkPlaceholder}
            autoFocus={Boolean(draft.text)}
            aria-required
            aria-invalid={tried && !href}
            aria-describedby={tried && !href ? "chat-link-problem" : undefined}
          />
          {tried && !href ? (
            <p id="chat-link-problem" role="alert" className="mt-1.5 text-xs text-wt-danger">
              {COPY.linkProblem}
            </p>
          ) : null}
        </div>
      </div>
    </WtFormDialog>
  );
}
