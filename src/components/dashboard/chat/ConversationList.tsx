"use client";

import { Flag, Hash, MoreHorizontal, PenSquare, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { ChatNotificationsBanner, ChatNotificationsButton } from "@/components/dashboard/chat/ChatNotifications";
import { ConversationSkeleton } from "@/components/dashboard/chat/ChatSkeletons";
import { ConversationRow } from "@/components/dashboard/chat/ConversationRow";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { CHAT_COPY as COPY } from "@/constants/chat";
import type { ChatConversation } from "@/types/chat";

interface Props {
  conversations: readonly ChatConversation[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onNewMessage: () => void;
  onNewChannel: () => void;
  onBrowse: () => void;
  /** HR/Admin only: opens the reported-messages review. */
  onReports?: () => void;
  reportCount?: number;
}

function ListActions({ onReports, reportCount = 0, onNewMessage, onNewChannel, onBrowse }: Props) {
  return (
    <div className="flex items-center gap-0.5">
      {onReports ? (
        <Button variant="ghost" size={reportCount ? "sm" : "icon-sm"} onClick={onReports} title={COPY.reportedMessages} aria-label={`${COPY.reportedMessages}${reportCount ? `: ${reportCount}` : ""}`}>
          <Flag aria-hidden />{reportCount ? <span className="tabular-nums text-wt-danger">{reportCount}</span> : null}
        </Button>
      ) : null}
      <ChatNotificationsButton />
      <Menu>
        <MenuTrigger render={<Button variant="ghost" size="icon-sm" title={COPY.more} aria-label={COPY.more} />}><MoreHorizontal aria-hidden /></MenuTrigger>
        <MenuContent>
          <MenuItem onClick={onBrowse}><Hash aria-hidden />{COPY.browse}</MenuItem>
          <MenuItem onClick={onNewChannel}><Plus aria-hidden />{COPY.newChannel}</MenuItem>
        </MenuContent>
      </Menu>
      <Button variant="ghost" size="icon-sm" onClick={onNewMessage} title={COPY.newMessage} aria-label={COPY.newMessage}><PenSquare aria-hidden /></Button>
    </div>
  );
}

function Notice({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }) {
  return (
    <div className="space-y-2 px-2 py-4">
      <p className="text-sm text-wt-text-muted">{text}</p>
      {action ? <Button variant="outline" size="sm" onClick={onAction}>{action}</Button> : null}
    </div>
  );
}

/** Channels and direct messages, newest activity first, with unread counts and a filter. */
export function ConversationList(props: Props) {
  const { conversations, loading, failed, onRetry, selectedId, onSelect, onNewMessage } = props;
  // UI state: the filter text.
  const [filter, setFilter] = useState("");
  const now = useMemo(() => new Date(), []);
  const term = filter.trim().toLowerCase();
  const visible = term ? conversations.filter((c) => c.title.toLowerCase().includes(term)) : conversations;
  const groups = [
    { label: COPY.channels, items: visible.filter((c) => c.kind === "CHANNEL") },
    { label: COPY.directMessages, items: visible.filter((c) => c.kind === "DM") },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 pl-4 pr-2">
        <h2 className="text-base font-semibold text-wt-text">{COPY.messages}</h2>
        <ListActions {...props} />
      </div>
      <ChatNotificationsBanner />
      <div className="px-3 pb-2"><SearchInput id="chat-search" value={filter} onChange={setFilter} placeholder={COPY.search} aria-label={COPY.search} /></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {loading ? (
          <ConversationSkeleton />
        ) : failed ? (
          <Notice text={COPY.listError} action={COPY.retry} onAction={onRetry} />
        ) : visible.length === 0 ? (
          term ? <Notice text={COPY.noMatch} action={COPY.clearSearch} onAction={() => setFilter("")} /> : <Notice text={COPY.emptyList} action={COPY.newMessage} onAction={onNewMessage} />
        ) : (
          groups.map((group) => (
            <section key={group.label}>
              <h3 className="px-2 pb-1 pt-3 text-xs font-medium text-wt-text-muted">{group.label}</h3>
              <ul>{group.items.map((c) => <ConversationRow key={c.id} conversation={c} now={now} active={c.id === selectedId} onSelect={onSelect} />)}</ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
