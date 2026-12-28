"use client";

import { ArrowLeft, LogOut, MoreHorizontal } from "lucide-react";

import { ChatAvatar } from "@/components/dashboard/chat/ChatAvatar";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { CHAT_COPY as COPY } from "@/constants/chat";
import type { ChatConversation } from "@/types/chat";

interface Props {
  conversation: ChatConversation;
  onBack: () => void;
  onLeave: (id: number) => void;
}

/** Who or what the open conversation is, with the way back (on a phone) and out of a channel. */
export function ChatThreadHeader({ conversation, onBack, onLeave }: Props) {
  const { partner } = conversation;
  const isChannel = conversation.kind === "CHANNEL";
  const about = isChannel ? [COPY.members(conversation.member_count), conversation.topic] : [partner?.department];
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-wt-border px-4 max-md:pl-2">
      <Button variant="ghost" size="icon" onClick={onBack} className="md:hidden" aria-label={COPY.back}><ArrowLeft aria-hidden /></Button>
      <ChatAvatar size="sm" name={conversation.title} channel={isChannel} isPrivate={conversation.is_private} userId={partner?.user_id} hasPhoto={partner?.has_photo} />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-semibold text-wt-text">{conversation.title}</h2>
        <p className="truncate text-xs text-wt-text-muted">{about.filter(Boolean).join(" · ")}</p>
      </div>
      {isChannel ? (
        <Menu>
          <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={COPY.channelOptions} />}><MoreHorizontal aria-hidden /></MenuTrigger>
          <MenuContent><MenuItem danger onClick={() => onLeave(conversation.id)}><LogOut aria-hidden />{COPY.leave}</MenuItem></MenuContent>
        </Menu>
      ) : null}
    </header>
  );
}
