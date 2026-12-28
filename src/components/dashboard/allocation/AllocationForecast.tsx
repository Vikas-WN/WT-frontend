"use client";

import { AllocationLine } from "@/components/dashboard/allocation/AllocationLine";
import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { ALLOCATION_COPY, FORECAST_COPY as COPY, FORECAST_PRESETS, FORECAST_SORT_CHOICES, PERSON_COPY } from "@/constants/allocationView";
import type { AllocationForecastState } from "@/hooks/allocation/useAllocationForecast";
import { useForecastRows } from "@/hooks/allocation/useForecastRows";
import { cn } from "@/lib/utils";
import type { AllocationRecord } from "@/types/allocationView";

/** Whose allocation ends within the chosen number of days. */
export function AllocationForecast({ forecast, projects, onOpen }: { forecast: AllocationForecastState; projects: readonly AllocationRecord[]; onOpen: (row: AllocationRecord) => void }) {
  const { rows, days, loading, failed } = forecast;
  const view = useForecastRows(rows, projects, days);
  return (
    <section aria-labelledby="allocation-forecast" className="wt-list-workspace">
      <header className="wt-list-heading">
        <div>
          <h2 id="allocation-forecast" className="text-base font-semibold text-wt-text">{COPY.title}</h2>
          <p className="text-sm text-wt-text-muted">{COPY.description(days)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-wt-text-muted">
          <ToolbarFilterSelect id="forecast-sort" className="w-44 min-w-0" aria-label={COPY.sortLabel} value={view.sortId} options={FORECAST_SORT_CHOICES} onChange={(value) => value && view.setSortId(value)} />
          <span>{COPY.within}</span>
          <div role="group" aria-label={COPY.within} className="flex gap-1">
            {FORECAST_PRESETS.map((preset) => (
              <Button key={preset} type="button" size="sm" variant={days === preset ? "secondary" : "outline"} aria-pressed={days === preset} disabled={loading} className={cn("tabular-nums", days === preset && "bg-wt-brand-soft text-wt-brand")} onClick={() => forecast.choose(preset)}>{preset}</Button>
            ))}
          </div>
          <input type="number" min={1} max={365} className="wt-input w-16 tabular-nums" value={forecast.input} onChange={(event) => forecast.setInput(event.target.value)} onBlur={forecast.commit} onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} disabled={loading} aria-label={COPY.inputLabel} />
          <span>{COPY.days}</span>
        </div>
      </header>
      {loading && !rows.length ? (
        <AllocationRowsSkeleton rows={3} label={PERSON_COPY.loading} />
      ) : failed ? (
        <EmptyState title={COPY.failed} description={ALLOCATION_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={() => void forecast.refetch()}>{ALLOCATION_COPY.retry}</Button>} />
      ) : rows.length ? (
        <>
          <ul className={cn("@container divide-y divide-wt-border px-4 transition-opacity", loading && "opacity-60")}>
            {view.pagination.pageItems.map((item) => <AllocationLine key={item.id} item={item} lead="both" onOpen={onOpen} />)}
          </ul>
          <PagedFooter pagination={view.pagination} />
        </>
      ) : (
        <EmptyState title={COPY.empty(days)} />
      )}
    </section>
  );
}
