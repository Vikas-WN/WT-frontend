"use client";

import { CheckCircle2, ChevronRight, Circle } from "lucide-react";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { summarizeChecklist, type ChecklistGroup, type ChecklistItem } from "@/utils/pulseChecklist";

/** A group with more outstanding items than this starts collapsed, so a long list never fills the screen. */
const OPEN_BY_DEFAULT_UP_TO = 3;

/** "24 need rating and comment · 1 needs comment": what is missing, counted by kind, for the collapsed bar. */
function missingSummary(items: readonly ChecklistItem[]): string {
  const counts = new Map<string, number>();
  // "12 more characters" and "3 more characters" are the same kind of gap: a reason that is still too short.
  for (const item of items) {
    const kind = item.missing.replace(/\d+ more characters?/, "a longer comment");
    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  return Array.from(counts, ([missing, count]) => `${count} ${count === 1 ? "needs" : "need"} ${missing}`).join(", ");
}

function ItemButton({ group, item, onSelect }: { group: ChecklistGroup; item: ChecklistItem; onSelect?: (group: ChecklistGroup, item: ChecklistItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(group, item)}
      disabled={!onSelect}
      className="flex w-full items-start gap-2 rounded-md px-1.5 py-1 text-left text-sm text-wt-text hover:bg-wt-surface-2 disabled:cursor-default disabled:hover:bg-transparent"
    >
      <Circle className="mt-px size-4 shrink-0 text-wt-warning" aria-hidden />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {item.label}
        <span className="text-wt-text-muted">, {item.missing}</span>
      </span>
    </button>
  );
}

/**
 * "What have I missed?": overall progress, then one bar per group. A finished group is a single tick; a group with
 * work left is a collapsible bar that says what is missing right on it (and how far along it is), and opens to the
 * items by name. Clicking an item takes you to it.
 */
export function SubmissionChecklist({
  groups,
  onSelect,
  className,
}: {
  groups: readonly ChecklistGroup[];
  onSelect?: (group: ChecklistGroup, item: ChecklistItem) => void;
  className?: string;
}) {
  const summary = summarizeChecklist(groups);
  if (summary.total === 0) return null;

  return (
    <section aria-label={PULSE_COPY.checklistTitle} className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-sm font-semibold text-wt-text">{PULSE_COPY.checklistTitle}</h3>
        <p className="text-xs text-wt-text-muted" aria-live="polite">
          {summary.complete ? PULSE_COPY.checklistDone : `${summary.done} of ${summary.total} done`}
        </p>
      </div>

      <ul className="mt-2 divide-y divide-wt-border">
        {groups.map((group) => {
          const outstanding = group.items.filter((item) => !item.done);
          const done = group.items.length - outstanding.length;

          if (outstanding.length === 0) {
            return (
                <li key={group.key} className="flex items-center gap-2 py-2 text-sm text-wt-text-muted">
                <CheckCircle2 className="size-4 shrink-0 text-wt-success" aria-hidden />
                {group.title}
                {group.items.length > 1 ? `, all ${group.items.length} done` : ""}
              </li>
            );
          }

          // One-item groups (projects, reviewer) need no bar: a single line.
          if (group.items.length === 1) {
            const item = outstanding[0];
            return (
              <li key={group.key}>
                <button
                  type="button"
                  onClick={() => onSelect?.(group, item)}
                  disabled={!onSelect}
                  className="flex w-full cursor-pointer items-start gap-2 py-2 text-left hover:text-wt-brand disabled:cursor-default"
                >
                  <Circle className="mt-px size-4 shrink-0 text-wt-warning" aria-hidden />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block text-sm font-medium text-wt-text">{group.title}</span>
                    <span className="mt-0.5 block text-xs text-wt-warning">
                      {item.label}: {item.missing}
                    </span>
                  </span>
                </button>
              </li>
            );
          }

          return (
            <li key={group.key}>
              <details open={outstanding.length <= OPEN_BY_DEFAULT_UP_TO} className="group/gap">
                <summary className="flex cursor-pointer list-none items-center gap-2 py-2 [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="size-4 shrink-0 text-wt-text-muted transition-transform group-open/gap:rotate-90" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium text-wt-text">{group.title}</span>
                      <span className="shrink-0 text-xs tabular-nums text-wt-text-muted">
                        {done}/{group.items.length}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs text-wt-warning">{missingSummary(outstanding)}</span>
                  </span>
                </summary>
                <ul className="max-h-72 space-y-0.5 overflow-y-auto pb-2 pl-4">
                  {outstanding.map((item) => (
                    <li key={item.key}>
                      <ItemButton group={group} item={item} onSelect={onSelect} />
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
