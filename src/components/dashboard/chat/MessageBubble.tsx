"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import dynamic from "next/dynamic";
import { useState } from "react";

import { ChatMarkdown } from "@/components/dashboard/chat/ChatMarkdown";
import { MessageActions } from "@/components/dashboard/chat/MessageActions";
import { MessageAttachment } from "@/components/dashboard/chat/MessageAttachment";
import { ReactionBar } from "@/components/dashboard/chat/ReactionBar";
import { CHAT_CONFETTI_EMOJI, CHAT_COPY as COPY } from "@/constants/chat";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/chat";
import { clockTime } from "@/utils/chatDisplay";

/** Beside a grouped message there is only room for the digits. */
const shortTime = (at: string) => clockTime(at).replace(/\s?[AP]M$/i, "");

const MessageEditor = dynamic(() => import("@/components/dashboard/chat/MessageEditor").then((m) => m.MessageEditor), { ssr: false });

interface Props {
  message: ChatMessage;
  /** Show the sender's name and avatar (the first message of a run). */
  startsGroup: boolean;
  onEdit: (id: number, body: string) => Promise<boolean>;
  onDelete: (id: number) => void;
  onReport: (id: number) => void;
  onReact: (id: number, emoji: string) => void;
  /** A picture or video finished loading (the list got taller). */
  onMediaLoad?: () => void;
}

const CONFETTI_COLOURS = ["var(--wt-danger)", "var(--wt-warning)", "var(--wt-success)", "var(--wt-info)", "var(--wt-brand)"];

/** A short burst of confetti over a message when someone reacts with 🎉 (a few dots; none at all for reduced motion). */
function Confetti() {
  return (
    <span className="pointer-events-none absolute left-16 top-2 z-10" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="wt-confetti absolute block size-1.5 rounded-sm"
          style={{
            backgroundColor: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
            ["--dx" as string]: `${(i - 7) * 11}px`,
            ["--dy" as string]: `${-30 - (i % 4) * 14}px`,
            animationDelay: `${(i % 5) * 30}ms`,
          }}
        />
      ))}
    </span>
  );
}

/** One message: grouped under a name and avatar when it opens a run, with its actions at the right. */
export function MessageBubble({ message, startsGroup, onEdit, onDelete, onReport, onReact, onMediaLoad }: Props) {
  // UI state: whether this message is being edited, and whether the confetti is showing.
  const [editing, setEditing] = useState(false);
  const [confetti, setConfetti] = useState(false);

  function react(emoji: string) {
    const adding = !(message.reactions ?? []).some((r) => r.emoji === emoji && r.mine);
    onReact(message.id, emoji);
    if (adding && emoji === CHAT_CONFETTI_EMOJI) {
      setConfetti(true);
      window.setTimeout(() => setConfetti(false), 1300);
    }
  }

  const deleted = message.deleted;
  return (
    <div className={cn("group relative flex gap-3 px-4 py-0.5 hover:bg-wt-surface-2 max-md:pr-12 pointer-coarse:pr-12", startsGroup && "mt-2.5")}>
      <div className="w-8 shrink-0">
        {startsGroup ? <PersonFace name={message.sender_name} who={personKey({ userId: message.sender_id })} /> : <span title={clockTime(message.created_at)} className="block whitespace-nowrap text-center text-2xs leading-5 tabular-nums text-wt-text-muted opacity-0 group-hover:opacity-100">{shortTime(message.created_at)}</span>}
      </div>
      <div className="min-w-0 flex-1">
        {startsGroup ? (
          <p className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-wt-text">{message.mine ? COPY.you : message.sender_name}</span>
            <span className="text-2xs text-wt-text-muted">{clockTime(message.created_at)}</span>
          </p>
        ) : null}
        {editing ? (
          <MessageEditor conversationId={message.conversation_id} body={message.body} onSave={(body) => onEdit(message.id, body)} onClose={() => setEditing(false)} />
        ) : deleted ? (
          <p className="text-sm italic text-wt-text-muted">{COPY.deletedMessage}</p>
        ) : (
          <>
            {message.body ? (
              <>
                <ChatMarkdown body={message.body} className={cn(message.pending && "opacity-60")} />
                {message.edited ? <span className="text-2xs text-wt-text-muted">({COPY.edited})</span> : null}
              </>
            ) : null}
            {message.attachment ? <MessageAttachment attachment={message.attachment} uploading={message.pending} onMediaLoad={onMediaLoad} /> : null}
            {!message.pending && message.reactions?.length ? <ReactionBar reactions={message.reactions} onReact={react} /> : null}
          </>
        )}
      </div>
      {confetti ? <Confetti /> : null}
      {!editing && !deleted && !message.pending ? (
        <MessageActions
          mine={message.mine}
          onReact={react}
          canEdit={Boolean(message.body) || !message.attachment}
          onEdit={() => setEditing(true)}
          onDelete={() => onDelete(message.id)}
          onReport={() => onReport(message.id)}
        />
      ) : null}
    </div>
  );
}
