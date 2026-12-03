"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ParameterGroup<T> {
  key: string;
  title: string;
  /** Small note beside the title, e.g. a weight. */
  note?: string | null;
  /** The things answered on this parameter's screen (KPIs, or one entry for a Webknot value theme). */
  units: readonly T[];
}

function ScreenHeader({ title, note, done, total }: { title: string; note?: string | null; done: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const complete = done === total;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h3 className="text-base font-semibold text-wt-text">{title}</h3>
      {note ? <span className="rounded-full bg-wt-surface-2 px-2.5 py-0.5 text-xs font-medium text-wt-text-muted">{note}</span> : null}
      <div className="ml-auto flex min-w-40 items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-wt-surface-3" aria-hidden>
          <div className={cn("h-full rounded-full transition-[width] duration-500", complete ? "bg-emerald-500" : "bg-[var(--wt-brand)]")} style={{ width: `${percent}%` }} />
        </div>
        <span className="text-xs tabular-nums text-wt-text-muted">
          {done} of {total} done
        </span>
      </div>
    </div>
  );
}

/**
 * One parameter per screen: chips for every parameter (with progress), then everything under the selected parameter
 * on a single screen. Previous / Next walk through the parameters, and only past the first or last one hand over to
 * the surrounding flow. With a single group the chips are left out.
 */
export function ParameterScreens<T>({
  groups,
  keyOf,
  isDone,
  render,
  label,
  beforeFirst,
  afterLast,
  target,
}: {
  groups: readonly ParameterGroup<T>[];
  keyOf: (unit: T) => string | number;
  isDone: (unit: T) => boolean;
  /** The whole screen for one parameter. */
  render: (group: ParameterGroup<T>) => ReactNode;
  /** Accessible name for the chips, e.g. "KPI". */
  label: string;
  /** Where Previous goes from the first parameter; no button there when omitted. */
  beforeFirst?: { label: string; onClick: () => void };
  /** Where Next goes from the last parameter; no button there when omitted. */
  afterLast?: { label: string; onClick: () => void };
  /** Open on the parameter holding this unit (from "What's left"). `nonce` makes a repeat request count. */
  target?: { key: string | number; nonce: number } | null;
}) {
  const top = useRef<HTMLDivElement>(null);
  // Start on the first parameter that still has something to do.
  const [activeKey, setActiveKey] = useState<string | null>(() => groups.find((g) => g.units.some((u) => !isDone(u)))?.key ?? groups[0]?.key ?? null);
  // Adopt a jump request while rendering (not in an effect): switch to the parameter that holds the unit.
  const [adopted, setAdopted] = useState<number | null>(null);
  if (target && target.nonce !== adopted) {
    setAdopted(target.nonce);
    const owner = groups.find((g) => g.units.some((u) => keyOf(u) === target.key));
    if (owner) setActiveKey(owner.key);
  }
  const at = Math.max(0, groups.findIndex((g) => g.key === activeKey));
  const group = groups[at];
  if (!group) return null;
  const prev = groups[at - 1];
  const next = groups[at + 1];

  const open = (key: string) => {
    setActiveKey(key);
    // The next screen starts at the top, not wherever the last one was scrolled to.
    top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  // A screen with several items gets a header with its progress; a single-item screen (a Webknot value theme) is
  // titled by its own card, so nothing is repeated.
  const header =
    groups.length > 1 && group.units.length > 1 ? (
      <ScreenHeader title={group.title} note={group.note} done={group.units.filter(isDone).length} total={group.units.length} />
    ) : null;
  const footer = (
    <div className="flex items-center justify-between gap-3">
      {prev || beforeFirst ? (
        <Button type="button" variant="ghost" size="sm" className="min-w-0 max-w-[48%]" onClick={prev ? () => open(prev.key) : beforeFirst?.onClick}>
          <ChevronLeft className="size-4 shrink-0" /> <span className="truncate">{prev ? prev.title : beforeFirst?.label}</span>
        </Button>
      ) : (
        <span />
      )}
      {next || afterLast ? (
        <Button type="button" variant="brand" size="sm" className="min-w-0 max-w-[48%]" onClick={next ? () => open(next.key) : afterLast?.onClick}>
          <span className="truncate">{next ? next.title : afterLast?.label}</span> <ChevronRight className="size-4 shrink-0" />
        </Button>
      ) : null}
    </div>
  );

  return (
    <div ref={top} className="scroll-mt-24 space-y-3">
      {groups.length > 1 ? (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label={`${label} parameters`}
        >
          {groups.map((g) => {
            const done = g.units.filter(isDone).length;
            const complete = done === g.units.length;
            const active = g.key === group.key;
            return (
              <button
                key={g.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => open(g.key)}
                className={cn(
                  "inline-flex max-w-full items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                  active
                    ? "border-[var(--wt-brand)] bg-[var(--wt-brand)] text-[var(--wt-brand-text)]"
                    : "border-wt-border bg-wt-surface-1 text-wt-text-muted hover:border-[var(--wt-brand)]/40"
                )}
              >
                {complete ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
                {g.title}
                <span className={cn("tabular-nums", active ? "opacity-80" : "text-wt-text-faint")}>
                  {done}/{g.units.length}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {header}

      <div key={group.key} className="space-y-3">
        {render(group)}
      </div>

      {footer}
    </div>
  );
}
