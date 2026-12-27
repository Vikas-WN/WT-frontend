"use client";

import { ArrowLeft, LogOut, Users } from "lucide-react";

import { ChatAvatar } from "@/components/dashboard/chat/ChatAvatar";
import { Button } from "@/components/ui/button";
import { CHAT_COPY as COPY } from "@/constants/chat";
import type { ChatConversation } from "@/types/chat";

interface Props {
  conversation: ChatConversation;
  onBack: () => void;
  onLeave: (id: number) => void;
}

/** Who or what the open conversation is, with the way back (on a phone) and out of a channel. */
export function ChatThreadHeader({ conversation, onBack, onLeave }: Props) {
  const isChannel = conversation.kind === "CHANNEL";
  return (
    <header className="flex items-center gap-3 border-b border-wt-border px-3 py-2.5">
      <button type="button" onClick={onBack} className="grid size-9 place-items-center rounded-lg text-wt-text-muted hover:bg-wt-surface-2 md:hidden" aria-label="Back to conversations">
        <ArrowLeft className="size-5" aria-hidden />
      </button>
      <ChatAvatar
        name={conversation.title}
        channel={isChannel}
        isPrivate={conversation.is_private}
        userId={conversation.partner?.user_id}
        hasPhoto={conversation.partner?.has_photo}
      />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-semibold text-wt-text">{conversation.title}</h2>
        <p className="flex items-center gap-1.5 truncate text-xs text-wt-text-muted">
          {isChannel ? (
            <>
              <Users className="size-3.5 shrink-0" aria-hidden />
              {COPY.members(conversation.member_count)}
              {conversation.topic ? <span className="truncate">· {conversation.topic}</span> : null}
            </>
          ) : (
            conversation.partner?.department ?? ""
          )}
        </p>
      </div>
      {isChannel ? (
        <Button variant="ghost" size="sm" onClick={() => onLeave(conversation.id)} title={COPY.leave}>
          <LogOut className="size-4" aria-hidden />
          <span className="hidden sm:inline">{COPY.leave}</span>
        </Button>
      ) : null}
    </header>
  );
}
