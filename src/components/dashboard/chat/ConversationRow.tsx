import { ChatAvatar } from "@/components/dashboard/chat/ChatAvatar";
import { CHAT_COPY as COPY } from "@/constants/chat";
import { cn } from "@/lib/utils";
import type { ChatConversation } from "@/types/chat";
import { listTime } from "@/utils/chatDisplay";

/** One conversation: its name, the last message, when, and how many are unread. */
export function ConversationRow({ conversation: c, active, now, onSelect }: { conversation: ChatConversation; active: boolean; now: Date; onSelect: (id: number) => void }) {
  const unread = c.unread_count > 0;
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(c.id)}
        aria-current={active ? "true" : undefined}
        className={cn("flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left pointer-coarse:py-2.5", active ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2")}
      >
        <ChatAvatar size="sm" name={c.title} channel={c.kind === "CHANNEL"} isPrivate={c.is_private} userId={c.partner?.user_id} hasPhoto={c.partner?.has_photo} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className={cn("truncate text-sm text-wt-text", unread ? "font-semibold" : "font-medium")}>{c.title}</span>
            <span className="shrink-0 text-2xs tabular-nums text-wt-text-muted">{listTime(c.last_message_at, now)}</span>
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className={cn("truncate text-xs", unread ? "text-wt-text" : "text-wt-text-muted")}>{c.last_message_preview ?? "—"}</span>
            {unread ? <span className="shrink-0 rounded bg-wt-brand px-1.5 py-0.5 text-2xs font-semibold leading-none tabular-nums text-wt-brand-text" aria-label={COPY.unread(c.unread_count)}>{c.unread_count > 99 ? "99+" : c.unread_count}</span> : null}
          </span>
        </span>
      </button>
    </li>
  );
}
