"use client";

import { useState } from "react";
import { Check } from "lucide-react";

import { PollTally } from "@/components/dashboard/announcements/PollTally";
import { Button } from "@/components/ui/button";
import { POLL_COPY as COPY } from "@/constants/announcements";
import { useVotePoll } from "@/hooks/announcements/useAnnouncements";
import { cn } from "@/lib/utils";
import type { Poll } from "@/types/announcement";

/** The poll in an announcement: choose and vote, then see how it stands. A vote can be changed until the poll closes. */
export function PollVoteBlock({ announcementId, poll }: { announcementId: number; poll: Poll }) {
  const vote = useVotePoll();
  const hasVoted = poll.my_option_ids.length > 0;
  // What is picked but not sent yet, kept apart from the saved vote so it can be cancelled.
  const [picked, setPicked] = useState<string[] | null>(null);
  const choosing = !poll.closed && (picked !== null || !hasVoted);
  const selection = picked ?? poll.my_option_ids;

  const toggle = (id: string) => {
    if (!poll.multiple) return setPicked([id]);
    setPicked((current) => {
      const base = current ?? poll.my_option_ids;
      return base.includes(id) ? base.filter((other) => other !== id) : [...base, id];
    });
  };

  return (
    <>
      <h3 className="text-sm font-semibold text-wt-text">{poll.question}</h3>
      <p className="mb-3 mt-0.5 text-xs text-wt-text-muted">{poll.closed ? COPY.closed : poll.multiple ? COPY.voteHintMultiple : COPY.voteHint}</p>
      {choosing ? (
        <>
          <ul className="divide-y divide-wt-border border-y border-wt-border">
            {poll.options.map((option) => {
              const on = selection.includes(option.id);
              return (
                <li key={option.id}>
                  <button type="button" onClick={() => toggle(option.id)} aria-pressed={on} className={cn("flex min-h-10 w-full items-center gap-2.5 px-2 py-2 text-left text-sm text-wt-text", on ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2")}>
                    <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center border", poll.multiple ? "rounded-sm" : "rounded-full", on ? "border-wt-brand bg-wt-brand text-wt-brand-text" : "border-wt-border-md")}>{on ? <Check className="size-3" /> : null}</span>
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="brand" size="sm" disabled={selection.length === 0 || vote.isPending} onClick={() => vote.mutate({ id: announcementId, optionIds: selection }, { onSuccess: () => setPicked(null) })}>{COPY.submit}</Button>
            {hasVoted ? <Button variant="ghost" size="sm" onClick={() => setPicked(null)}>{COPY.cancel}</Button> : null}
            <span className="ml-auto text-xs text-wt-text-muted">{COPY.voters(poll.total_voters)}</span>
          </div>
        </>
      ) : (
        <>
          <PollTally poll={poll} />
          {poll.closed ? null : <Button variant="outline" size="sm" className="mt-3" onClick={() => setPicked(poll.my_option_ids)}>{COPY.change}</Button>}
        </>
      )}
    </>
  );
}
