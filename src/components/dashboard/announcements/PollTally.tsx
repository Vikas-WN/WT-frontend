import { Check } from "lucide-react";

import { POLL_COPY } from "@/constants/announcements";
import type { Poll } from "@/types/announcement";

const percentOf = (votes: number, total: number) => (total > 0 ? Math.round((votes / total) * 100) : 0);

/** How the votes stand, one bar per option. */
export function PollTally({ poll }: { poll: Poll }) {
  return (
    <>
      <ul className="space-y-3">
        {poll.options.map((option) => {
          const percent = percentOf(option.votes, poll.total_voters);
          return (
            <li key={option.id} className="text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex min-w-0 items-center gap-1.5 break-words text-wt-text">
                  {option.label}
                  {poll.my_option_ids.includes(option.id) ? <Check className="size-3.5 shrink-0 text-wt-brand" aria-label={POLL_COPY.mine} /> : null}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-wt-text-muted">{option.votes} · {percent}%</span>
              </div>
              <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-wt-surface-3"><div className="h-full bg-wt-brand" style={{ width: `${percent}%` }} /></div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-wt-text-muted">{POLL_COPY.voters(poll.total_voters)}</p>
    </>
  );
}
