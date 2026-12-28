import Link from "next/link";
import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type SummaryTone = "default" | "success" | "warning" | "danger" | "info";

export interface SummaryItem {
  id: string;
  label: string;
  value: ReactNode;
  /** One short line of context under the figure. */
  hint?: ReactNode;
  tone?: SummaryTone;
  /** Makes the figure a filter for the list below it. */
  onSelect?: () => void;
  selected?: boolean;
  /** Opens the page behind the figure. */
  href?: string;
  /** This figure is still loading, while others may already be there. */
  loading?: boolean;
}

const TONE_CLASS: Record<SummaryTone, string> = {
  default: "text-wt-text",
  success: "text-wt-success",
  warning: "text-wt-warning",
  danger: "text-wt-danger",
  info: "text-wt-info",
};

/** The few numbers that belong to one page, in a single strip. Use this instead of a row of cards. */
export function SummaryStrip({ items, label, loading = false, className }: { items: readonly SummaryItem[]; label: string; loading?: boolean; className?: string }) {
  return (
    <div role="group" aria-label={label} aria-busy={loading || undefined} className={cn("wt-summary", className)}>
      {items.map(({ id, label: name, value, hint, tone = "default", onSelect, selected, href, loading: itemLoading }) => {
        const pending = loading || itemLoading;
        const body = (
          <>
            <span className="block text-xs font-medium text-wt-text-muted">{name}</span>
            {pending ? <Skeleton className="mt-1 h-6 w-14" /> : <span className={cn("block text-xl font-semibold tabular-nums", TONE_CLASS[tone])}>{value}</span>}
            {hint && !pending ? <span className="block truncate text-xs text-wt-text-muted">{hint}</span> : null}
          </>
        );
        return onSelect ? (
          <button key={id} type="button" aria-pressed={selected} onClick={onSelect} className={cn("cursor-pointer px-4 py-2.5 text-left transition-colors hover:bg-wt-surface-2", selected && "shadow-[0_0_0_1px_var(--wt-border),inset_0_-2px_0_var(--wt-brand)]")}>{body}</button>
        ) : href ? (
          <Link key={id} href={href} aria-busy={pending || undefined} className="min-w-0 px-4 py-2.5 transition-colors hover:bg-wt-surface-2">{body}</Link>
        ) : (
          <div key={id} className="px-4 py-2.5">{body}</div>
        );
      })}
    </div>
  );
}
