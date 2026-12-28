"use client";

import { weightTone } from "@/components/dashboard/pulse/kpis/WeightNote";
import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { Button } from "@/components/ui/button";
import { setTotal, type KpiSetsState } from "@/hooks/pulse/useKpiSets";
import { cn } from "@/lib/utils";

const PER_PAGE = 14;

/** Choose the KPI set to look at: designation, where it applies, and its total weight. */
export function KpiSetList({ state }: { state: KpiSetsState }) {
  const { sets, selected, bandName } = state;
  const pages = usePaged(sets, PER_PAGE, [state.searchQuery, state.filterBandId, state.filterDepartment]);
  return (
    <div className="min-w-0 border-b border-wt-border lg:border-b-0 lg:border-r">
      {sets.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-wt-text-muted">
          <p>No KPI sets match.</p>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={state.clearFilters}>Clear filters</Button>
        </div>
      ) : null}
      <ul aria-label="KPI sets" className="max-h-72 divide-y divide-wt-border overflow-y-auto lg:max-h-none">
        {pages.pageItems.map((set) => {
          const total = setTotal(set.goals);
          const active = set.key === selected?.key;
          return (
            <li key={set.key}>
              <button type="button" onClick={() => state.select(set.key)} aria-current={active ? "true" : undefined} className={cn("flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand", active ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2")}>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-sm font-medium", active ? "text-wt-brand" : "text-wt-text")}>{set.label}</span>
                  <span className="block truncate text-xs text-wt-text-muted">{bandName(set.bandId)} · {set.department}</span>
                </span>
                <span className={cn("shrink-0 text-xs font-medium tabular-nums", weightTone(total))}>{total}%</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Pager {...pages} className="border-t border-wt-border px-4 py-2" />
    </div>
  );
}
