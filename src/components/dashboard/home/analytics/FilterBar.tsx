import { X } from "lucide-react";

import { ANALYTICS_COPY as COPY, DIMENSION_LABELS } from "@/constants/homeAnalytics";
import type { ChartFilters } from "@/hooks/analytics/useChartFilters";

/** What was picked in the charts, each with a way to let go of it. */
export function FilterBar({ filters: { filters, toggle, clear }, nameOf }: { filters: ChartFilters; nameOf: (dimension: string, value: string) => string }) {
  const picked = Object.entries(filters);
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-2 text-sm text-wt-text-muted" role="status">
      {picked.length === 0 ? <p>{COPY.hint}</p> : <span>{COPY.filteredBy}</span>}
      {picked.map(([dimension, value]) => {
        const name = `${DIMENSION_LABELS[dimension] ?? dimension}: ${nameOf(dimension, value)}`;
        return (
          <button key={dimension} type="button" aria-label={COPY.remove(name)} onClick={() => toggle({ [dimension]: value })} className="inline-flex min-h-7 max-w-72 cursor-pointer items-center gap-1.5 rounded-md bg-wt-brand-soft px-2 py-1 font-medium text-wt-text hover:bg-wt-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand">
            <span className="truncate">{name}</span><X className="size-3.5 shrink-0" aria-hidden />
          </button>
        );
      })}
      {picked.length > 1 ? <button type="button" onClick={clear} className="cursor-pointer rounded font-medium text-wt-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand">{COPY.clear}</button> : null}
    </div>
  );
}
