"use client";

import { useState, type KeyboardEvent } from "react";
import { Lock, MessagesSquare, Send } from "lucide-react";

import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { UserAvatar } from "@/components/dashboard/ui/profile";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { PULSE_DISCUSSION_MESSAGE_MAX } from "@/constants/pulse";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { usePostReviewDiscussionMessage, useReviewDiscussion } from "@/hooks/pulse/useReviewDiscussion";
import { cn } from "@/lib/utils";
import type { ReviewDiscussionMessage } from "@/types/kpi";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

function Message({ message, mine }: { message: ReviewDiscussionMessage; mine: boolean }) {
  const { author } = message;
  return (
    <li className="flex items-start gap-3">
      <UserAvatar profile={{ name: author.name, emp_id: author.emp_id, email: author.email }} fallbackName={author.name} size="sm" />
      <div className={cn("min-w-0 flex-1 rounded-xl border px-3.5 py-2.5", mine ? "border-[var(--wt-brand)]/30 bg-[var(--wt-brand-soft)]" : "border-wt-border bg-wt-surface-2/50")}>
        <p className="flex flex-wrap items-baseline gap-x-2 text-xs">
          <span className="font-semibold text-wt-text">{mine ? PULSE_COPY.discussionYou : author.name}</span>
          <time className="text-wt-text-faint">{formatApiDateTimeDisplay(message.created_at)}</time>
        </p>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-wt-text [overflow-wrap:anywhere]">{message.body}</p>
      </div>
    </li>
  );
}

/** The managers a review went to talk it over here before one of them sends the final review. Messages are plain
 *  text, oldest first; the other managers' new messages appear as the thread is re-read. */
export function DiscussionTab({
  submissionId,
  myEmail,
  text: controlledText,
  onTextChange,
}: {
  submissionId: number;
  myEmail: string | undefined;
  /** The unsent message, when the parent keeps it (so it survives switching tabs). Uncontrolled when omitted. */
  text?: string;
  onTextChange?: (text: string) => void;
}) {
  const thread = useReviewDiscussion(submissionId);
  const post = usePostReviewDiscussionMessage(submissionId);
  // What the manager is typing when the parent doesn't keep it; cleared once the message is sent.
  const [localText, setLocalText] = useState("");
  const text = controlledText ?? localText;
  const setText = onTextChange ?? setLocalText;
  const me = (myEmail ?? "").toLowerCase();

  if (thread.isLoading) return <SectionLoading label="" />;
  if (thread.isError || !thread.data) return <LoadFailed what="the discussion" onRetry={() => void thread.refetch()} />;

  const { messages, open } = thread.data;
  const body = text.trim();
  const send = () => {
    if (!body || post.isPending) return;
    post.mutate(body, { onSuccess: () => setText("") });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      send();
    }
  };

  return (
    <section aria-label={PULSE_COPY.discussionTab} className="space-y-4 rounded-2xl border border-wt-border bg-wt-surface-1 p-4 sm:p-5">
      <p className="flex items-start gap-2 text-xs text-wt-text-muted">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {PULSE_COPY.discussionPrivacy}
      </p>

      {messages.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-wt-border px-4 py-8 text-center">
          <MessagesSquare className="size-6 text-wt-text-faint" aria-hidden />
          <p className="max-w-sm text-sm text-wt-text-muted">{PULSE_COPY.discussionEmpty}</p>
        </div>
      ) : (
        <ol className="space-y-3" aria-live="polite">
          {messages.map((m) => (
            <Message key={m.id} message={m} mine={m.author.email.toLowerCase() === me} />
          ))}
        </ol>
      )}

      {open ? (
        <div className="space-y-2 border-t border-wt-border pt-4">
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            rows={3}
            maxLength={PULSE_DISCUSSION_MESSAGE_MAX}
            placeholder={PULSE_COPY.discussionPlaceholder}
            aria-label={PULSE_COPY.discussionPlaceholder}
            disabled={post.isPending}
            className="field-sizing-content min-h-20 w-full resize-y rounded-xl border border-wt-border bg-wt-surface-2/50 px-3.5 py-2.5 text-sm text-wt-text placeholder:text-wt-text-faint focus:border-[var(--wt-brand)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/25 disabled:opacity-60"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs tabular-nums text-wt-text-faint">
              {text.length}/{PULSE_DISCUSSION_MESSAGE_MAX}
            </span>
            <Button type="button" variant="brand" size="sm" onClick={send} disabled={!body || post.isPending}>
              <Send className="size-4" /> {post.isPending ? PULSE_COPY.discussionSending : PULSE_COPY.discussionSend}
            </Button>
          </div>
        </div>
      ) : (
        <p role="status" className="rounded-lg border border-wt-border bg-wt-surface-2/60 px-3 py-2.5 text-sm text-wt-text-muted">
          {PULSE_COPY.discussionClosed}
        </p>
      )}
    </section>
  );
}
