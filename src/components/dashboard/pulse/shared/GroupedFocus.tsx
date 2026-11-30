"use client";

import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";

import { FocusItems } from "@/components/dashboard/pulse/shared/FocusItems";
import { cn } from "@/lib/utils";

export interface FocusGroup<T> {
  key: string;
  title: string;
  /** Small note beside the title, e.g. a weight. */
  note?: string | null;
  items: readonly T[];
}

/**
 * Parameter by parameter, then item by item: chips for each group (with its progress) and, below, the
 * group's items one at a time. Back / Next walk through the items, then on to the neighbouring group, and
 * only past the first or last group do they hand over to the surrounding flow. With a single group the
 * chips are left out.
 */
export function GroupedFocus<T>({
  groups,
  keyOf,
  isDone,
  render,
  label,
  beforeFirst,
  afterLast,
  target,
}: {
  groups: readonly FocusGroup<T>[];
  keyOf: (item: T) => string | number;
  isDone: (item: T) => boolean;
  render: (item: T, position: { index: number; total: number; group: FocusGroup<T>; isLastOverall: boolean }) => ReactNode;
  /** Accessible name for one item, e.g. "KPI". */
  label: string;
  beforeFirst: { label: string; onClick: () => void };
  afterLast: { label: string; onClick: () => void };
  /** Open on this item (its group, then the item), e.g. from "What's left". `nonce` makes a repeat request count. */
  target?: { key: string | number; nonce: number } | null;
}) {
  // Start on the first group that still has something to do.
  const [activeKey, setActiveKey] = useState<string | null>(() => groups.find((g) => g.items.some((item) => !isDone(item)))?.key ?? groups[0]?.key ?? null);
  // Adopt a jump request while rendering (not in an effect): switch to the item's group, and remount its items on it.
  const [adopted, setAdopted] = useState<number | null>(null);
  if (target && target.nonce !== adopted) {
    setAdopted(target.nonce);
    const owner = groups.find((g) => g.items.some((item) => keyOf(item) === target.key));
    if (owner) setActiveKey(owner.key);
  }
  const at = Math.max(0, groups.findIndex((g) => g.key === activeKey));
  const group = groups[at];
  if (!group) return null;
  const prev = groups[at - 1];
  const next = groups[at + 1];

  return (
    <div className="space-y-3">
      {groups.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={`${label} groups`}>
          {groups.map((g) => {
            const done = g.items.filter(isDone).length;
            const complete = done === g.items.length;
            const active = g.key === group.key;
            return (
              <button
                key={g.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveKey(g.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                  active
                    ? "border-[var(--wt-brand)] bg-[var(--wt-brand)] text-[var(--wt-brand-text)]"
                    : "border-wt-border bg-wt-surface-1 text-wt-text-muted hover:border-[var(--wt-brand)]/40"
                )}
              >
                {complete ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
                {g.title}
                <span className={cn("tabular-nums", active ? "opacity-80" : "text-wt-text-faint")}>
                  {done}/{g.items.length}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {groups.length > 1 ? (
        <p className="px-1 text-xs text-wt-text-muted">
          <span className="font-semibold text-wt-text">{group.title}</span>
          {group.note ? ` · ${group.note}` : ""}
        </p>
      ) : null}

      <FocusItems
        key={`${group.key}:${adopted ?? 0}`}
        startKey={target && group.items.some((item) => keyOf(item) === target.key) ? target.key : null}
        items={group.items}
        keyOf={keyOf}
        isDone={isDone}
        label={label}
        beforeFirst={prev ? { label: prev.title, onClick: () => setActiveKey(prev.key) } : beforeFirst}
        afterLast={next ? { label: next.title, onClick: () => setActiveKey(next.key) } : afterLast}
        render={(item, position) => render(item, { ...position, group, isLastOverall: !next && position.index === position.total - 1 })}
      />
    </div>
  );
}
