"use client";

import { Tooltip } from "@/components/ui/tooltip";
import { SERIES_CLASS, CHART_TOOLTIP_DELAY_MS } from "@/constants/homeAnalytics";
import { cn } from "@/lib/utils";

export interface ColumnSeries {
  id: string;
  label: string;
}
export interface StackedColumn {
  id: string;
  label: string;
  /** On a phone, when the label is too long for a narrow column. */
  shortLabel?: string;
  total: string;
  /** Read out and shown when pointed at. */
  detail: string;
  /** One value per series, in the same order. */
  values: readonly number[];
}

type StackedColumnsProps = {
  label: string;
  series: readonly ColumnSeries[];
  columns: readonly StackedColumn[];
  selected?: string;
  onSelect: (id: string) => void;
  selectedSeries?: string;
  /** Leave out for a series that can't be picked, such as "Other". */
  onSelectSeries: (id: string) => void;
  isPickable: (seriesId: string) => boolean;
};

/** Columns split by series. A column filters by its period, a name in the legend filters by that series. */
export function StackedColumns({ label, series, columns, selected, onSelect, selectedSeries, onSelectSeries, isPickable }: StackedColumnsProps) {
  const most = Math.max(...columns.map(({ values }) => values.reduce((sum, value) => sum + value, 0)), 1);
  return (
    <>
      <ul aria-label={label} className="mt-2 grid grid-flow-col auto-cols-fr gap-0.5">
        {columns.map((column) => (
          <li key={column.id} className="min-w-0">
            <Tooltip delay={CHART_TOOLTIP_DELAY_MS} label={column.detail}>
              <button
                type="button"
                aria-pressed={selected === column.id}
                aria-label={column.detail}
                onClick={() => onSelect(column.id)}
                className={cn("w-full cursor-pointer rounded-md px-0.5 py-1.5 text-center transition-[opacity,background-color] hover:bg-wt-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand", selected && selected !== column.id && "opacity-40 hover:opacity-100")}
              >
                <span className="block truncate text-xs font-medium tabular-nums text-wt-text max-sm:sr-only">{column.total}</span>
                <span className="mx-auto mt-1 flex h-40 w-full max-w-6 flex-col-reverse gap-0.5 border-b border-wt-border-md">
                  {column.values.map((value, index) =>
                    value > 0 ? <span key={series[index].id} className={cn("w-full shrink-0 transition-[height] duration-[var(--wt-duration-fast)] last:rounded-t motion-reduce:transition-none", SERIES_CLASS[index])} style={{ height: `calc(${(value / most) * 100}% - 2px)` }} /> : null
                  )}
                </span>
                <span className="mt-1 block truncate text-xs text-wt-text-muted">{column.shortLabel ? <><span className="sm:hidden">{column.shortLabel}</span><span className="max-sm:hidden">{column.label}</span></> : column.label}</span>
              </button>
            </Tooltip>
          </li>
        ))}
      </ul>
      <ul className="mt-2 flex flex-wrap gap-x-1 gap-y-1">
        {series.map(({ id, label: name }, index) => {
          const body = <><span className={cn("size-2.5 shrink-0 rounded-sm", SERIES_CLASS[index])} aria-hidden /><span className="truncate">{name}</span></>;
          const shared = "flex max-w-56 items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-wt-text-muted";
          return (
            <li key={id} className="min-w-0">
              {isPickable(id) ? <button type="button" aria-pressed={selectedSeries === id} onClick={() => onSelectSeries(id)} className={cn(shared, "cursor-pointer hover:bg-wt-surface-2 hover:text-wt-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand", selectedSeries === id && "bg-wt-brand-soft font-medium text-wt-text")}>{body}</button> : <span className={shared}>{body}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
