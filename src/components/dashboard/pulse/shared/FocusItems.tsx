"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * One item at a time: a slim position strip (one dot per item, green once done), the current item, and
 * Back / Next. Past the ends the buttons hand over to the surrounding flow ("Back to Work & wins",
 * "Continue to Webknot values"), so a step needs no separate navigation bar of its own.
 */
export function FocusItems<T>({
  items,
  keyOf,
  isDone,
  render,
  label,
  beforeFirst,
  afterLast,
  startKey,
}: {
  items: readonly T[];
  keyOf: (item: T) => string | number;
  isDone: (item: T) => boolean;
  render: (item: T, position: { index: number; total: number }) => ReactNode;
  /** Accessible name of the strip, e.g. "KPIs". */
  label: string;
  /** What the Back button does on the first item. */
  beforeFirst: { label: string; onClick: () => void };
  /** What the Next button does on the last item. */
  afterLast: { label: string; onClick: () => void };
  /** Open on this item instead of the first one still to do (used when jumping in from "What's left"). */
  startKey?: string | number | null;
}) {
  // Start on the first item still to do, so coming back to a half-finished step picks up where it left off.
  const [index, setIndex] = useState(() => {
    const requested = startKey == null ? -1 : items.findIndex((item) => keyOf(item) === startKey);
    return requested >= 0 ? requested : Math.max(0, items.findIndex((item) => !isDone(item)));
  });
  const safeIndex = Math.min(index, items.length - 1);
  const item = items[safeIndex];
  const first = safeIndex === 0;
  const last = safeIndex === items.length - 1;
  const doneCount = items.filter(isDone).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <p className="shrink-0 text-xs font-semibold tabular-nums text-wt-text-muted" aria-live="polite">
          {safeIndex + 1} / {items.length}
        </p>
        <div className="flex min-w-0 flex-1 flex-wrap gap-1" role="tablist" aria-label={label}>
          {items.map((entry, i) => {
            const done = isDone(entry);
            const current = i === safeIndex;
            return (
              <button
                key={keyOf(entry)}
                type="button"
                role="tab"
                aria-selected={current}
                aria-label={`${label} ${i + 1}${done ? ", done" : ""}`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 min-w-3 flex-1 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                  current ? "bg-[var(--wt-brand)]" : done ? "bg-emerald-500/70 hover:bg-emerald-500" : "bg-wt-surface-3 hover:bg-wt-border-md"
                )}
              />
            );
          })}
        </div>
        <p className="shrink-0 text-xs text-wt-text-muted tabular-nums">{doneCount} done</p>
      </div>

      {item !== undefined ? render(item, { index: safeIndex, total: items.length }) : null}

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" size="sm" className="min-w-0 max-w-[48%]" onClick={first ? beforeFirst.onClick : () => setIndex(safeIndex - 1)}>
          <ChevronLeft className="size-4 shrink-0" /> <span className="truncate">{first ? beforeFirst.label : "Previous"}</span>
        </Button>
        <Button type="button" variant="brand" size="sm" className="min-w-0 max-w-[48%]" onClick={last ? afterLast.onClick : () => setIndex(safeIndex + 1)}>
          <span className="truncate">{last ? afterLast.label : "Next"}</span> <ChevronRight className="size-4 shrink-0" />
        </Button>
      </div>
    </div>
  );
}
