import type { ReactNode } from "react";

import type { SummaryTone } from "@/components/dashboard/ui/SummaryStrip";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  title: ReactNode;
  /** Who did it, or any extra line. */
  detail?: ReactNode;
  /** Already formatted for the reader. */
  when?: string;
  tone?: SummaryTone;
}

const DOT_CLASS: Record<SummaryTone, string> = {
  default: "bg-wt-text-faint",
  success: "bg-wt-success-solid",
  warning: "bg-wt-warning-solid",
  danger: "bg-wt-danger-solid",
  info: "bg-wt-info-solid",
};

/** What happened to a record, newest or oldest first as given: requests, assets, claims, audit history. */
export function ActivityTimeline({ entries, label, className }: { entries: readonly TimelineEntry[]; label: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("text-sm", className)}>
      {entries.map(({ id, title, detail, when, tone = "default" }) => (
        <li key={id} className="relative flex gap-3 pb-4 last:pb-0 before:absolute before:bottom-0 before:left-[3px] before:top-3 before:w-px before:bg-wt-border last:before:hidden">
          <span aria-hidden className={cn("relative mt-1.5 size-[7px] shrink-0 rounded-full", DOT_CLASS[tone])} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium text-wt-text">{title}</span>
              {when ? <span className="text-xs text-wt-text-muted tabular-nums">{when}</span> : null}
            </div>
            {detail ? <div className="mt-0.5 text-wt-text-muted">{detail}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
