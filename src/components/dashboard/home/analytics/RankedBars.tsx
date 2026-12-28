"use client";

import { useState } from "react";

import { ANALYTICS_COPY as COPY, RANKED_BARS_ROWS } from "@/constants/homeAnalytics";
import { cn } from "@/lib/utils";

export interface RankedBar {
  id: string;
  label: string;
  /** The value in words, such as "24h · 40%". */
  value: string;
  /** Length of the bar, 0 to 100. */
  percent: number;
}

/** One bar per name. Picking one filters every other chart; the rest of this list stays to compare with. */
export function RankedBars({ label, bars, selected, onSelect }: { label: string; bars: readonly RankedBar[]; selected?: string; onSelect: (id: string) => void }) {
  // UI state: a long list opened to its end.
  const [all, setAll] = useState(false);
  const shown = all ? bars : bars.filter(({ id }, index) => index < RANKED_BARS_ROWS || id === selected);
  return (
    <>
      <ul aria-label={label} className="-mx-2 mt-1">
        {shown.map((bar) => (
          <li key={bar.id}>
            <button
              type="button"
              aria-pressed={selected === bar.id}
              onClick={() => onSelect(bar.id)}
              className={cn("w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-sm transition-[opacity,background-color] hover:bg-wt-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand", selected === bar.id && "bg-wt-brand-soft", selected && selected !== bar.id && "opacity-50 hover:opacity-100")}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate font-medium text-wt-text" title={bar.label}>{bar.label}</span>
                <span className="shrink-0 text-xs tabular-nums text-wt-text-muted">{bar.value}</span>
              </span>
              <span className="mt-1 block h-2 rounded-r bg-wt-surface-3" aria-hidden>
                <span className="block h-full rounded-r bg-series-1 transition-[width] duration-[var(--wt-duration-fast)] motion-reduce:transition-none" style={{ width: `${Math.min(100, bar.percent)}%` }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {bars.length > RANKED_BARS_ROWS ? (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-1 self-start rounded text-sm font-medium text-wt-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand">
          {all ? COPY.showFewer : COPY.showAll(bars.length)}
        </button>
      ) : null}
    </>
  );
}
