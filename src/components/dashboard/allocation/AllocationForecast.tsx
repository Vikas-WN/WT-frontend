"use client";

import { AllocationRow } from "@/components/dashboard/allocation/AllocationRow";
import { AllocationRowsSkeleton } from "@/components/dashboard/allocation/AllocationRowsSkeleton";
import { PagedFooter } from "@/components/dashboard/allocation/PagedFooter";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SelectField } from "@/components/dashboard/ui/forms";
import { ALLOCATION_COPY, FORECAST_COPY as COPY, FORECAST_PRESETS, FORECAST_SORT_CHOICES, PERSON_COPY } from "@/constants/allocationView";
import { useForecastRows } from "@/hooks/allocation/useForecastRows";
import type { AllocationRecord } from "@/types/allocationView";
import { cn } from "@/lib/utils";

/** Whose allocation ends within the chosen number of days. */
export function AllocationForecast({ rows, projects, days, daysInput, onDaysInput, onCommit, onDays, loading, failed, onOpen }: {
  rows: readonly AllocationRecord[];
  projects: readonly AllocationRecord[];
  days: number;
  daysInput: string;
  onDaysInput: (value: string) => void;
  onCommit: () => void;
  onDays: (days: number) => void;
  loading: boolean;
  failed: boolean;
  onOpen: (row: AllocationRecord) => void;
}) {
  const view = useForecastRows(rows, projects, days);
  return (
    <section className="space-y-4 border-t border-wt-border pt-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-wt-text">{COPY.title}</h3>
          <p className="text-sm text-wt-text-muted">{COPY.description(days)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-wt-text-muted">
          <span>{COPY.within}</span>
          {FORECAST_PRESETS.map((preset) => (
            <button key={preset} type="button" aria-pressed={days === preset} disabled={loading} onClick={() => onDays(preset)} className={cn("h-9 min-w-11 rounded-lg border px-3 font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-[var(--wt-brand)]", days === preset ? "border-transparent bg-wt-brand-soft text-wt-brand" : "border-wt-border hover:text-wt-text")}>
              {preset}
            </button>
          ))}
          <input type="number" min={1} max={365} className="input-field h-9 !w-20 px-3 text-sm tabular-nums" value={daysInput} onChange={(event) => onDaysInput(event.target.value)} onBlur={onCommit} onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} disabled={loading} aria-label={COPY.inputLabel} />
          <span>{COPY.days}</span>
        </div>
      </div>
      {loading && !rows.length ? (
        <AllocationRowsSkeleton rows={3} label={PERSON_COPY.loading} />
      ) : failed ? (
        <EmptyState variant="inline" title={COPY.failed} />
      ) : rows.length ? (
        <>
          <div className="w-full sm:w-56">
            <SelectField label={ALLOCATION_COPY.sort} value={view.sortId} options={FORECAST_SORT_CHOICES} onChange={(value) => value && view.setSortId(value)} clearSelectionOnEmptyInput={false} />
          </div>
          <div className={cn("wt-alloc-list transition-opacity", loading && "opacity-60")}>
            <ul>{view.pagination.pageItems.map((item, index) => <AllocationRow key={item.id} item={item} index={index} showProject onOpen={onOpen} />)}</ul>
          </div>
          <PagedFooter pagination={view.pagination} />
        </>
      ) : (
        <EmptyState variant="inline" title={COPY.empty(days)} />
      )}
    </section>
  );
}
