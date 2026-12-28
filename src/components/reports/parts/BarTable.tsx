"use client";

import { useId, useState, type ReactNode } from "react";

import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { Button } from "@/components/ui/button";
import { REPORT_CHART_ROWS, REPORT_COPY as COPY } from "@/constants/reports";
import { cn } from "@/lib/utils";
import { niceMax } from "@/utils/reports/groupReport";

export type SeriesColor = "one" | "two" | "three" | "four" | "five";

const FILL: Record<SeriesColor, string> = { one: "bg-chart-1", two: "bg-chart-2", three: "bg-chart-3", four: "bg-chart-4", five: "bg-chart-5" };

export interface BarSeries {
  label: string;
  color: SeriesColor;
}

export interface BarRow {
  key: string;
  label: string;
  /** Replaces the plain label, for example with a button that filters the list below. */
  name?: ReactNode;
  /** One value per series, in the same order. */
  values: readonly number[];
  /** Extra columns after the figures. */
  extra?: readonly ReactNode[];
}

const NUMBER = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

function Bar({ values, series, max }: { values: readonly number[]; series: readonly BarSeries[]; max: number }) {
  return (
    <span className="flex h-3 w-full gap-0.5" aria-hidden>
      {series.map(({ label, color }, i) => (values[i] > 0 ? <span key={label} className={cn("min-w-0.5 rounded-xs", FILL[color])} style={{ width: `${(values[i] / max) * 100}%` }} /> : null))}
    </span>
  );
}

/**
 * A bar chart that is a real table: each row has its name, its bar and its figures, so nothing depends on colour, hovering
 * or seeing the bars. More than one series stacks, and the column heads are the legend.
 */
export function BarTable({ title, hint, rowHeader, rows, series, max, unit = "", extraHeaders = [], footer }: { title: string; hint?: string; rowHeader: string; rows: readonly BarRow[]; series: readonly BarSeries[]; /** The end of the scale; worked out from the rows when left out. */ max?: number; unit?: string; extraHeaders?: readonly string[]; footer?: BarRow }) {
  const headingId = useId();
  // UI state: whether every bar is shown, or only the largest.
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? rows : rows.slice(0, REPORT_CHART_ROWS);
  const end = max ?? niceMax(Math.max(0, ...rows.map(({ values }) => values.reduce((sum, value) => sum + value, 0))));
  const stacked = series.length > 1;

  const cells = (row: BarRow) => (
    <>
      <TableCell className="hidden w-full sm:table-cell"><Bar values={row.values} series={series} max={end} /></TableCell>
      {series.map(({ label }, i) => <TableCell key={label} className="text-right tabular-nums">{NUMBER.format(row.values[i])}{unit}</TableCell>)}
      {extraHeaders.map((header, i) => <TableCell key={header} className="text-right tabular-nums">{row.extra?.[i]}</TableCell>)}
    </>
  );

  return (
    <section aria-labelledby={headingId} className="wt-list-workspace">
      <header className="wt-list-heading">
        <div>
          <h2 id={headingId} className="text-base font-semibold text-wt-text">{title}</h2>
          {hint ? <p className="text-sm text-wt-text-muted">{hint}</p> : null}
        </div>
      </header>
      <div className="overflow-x-auto" tabIndex={0} role="group" aria-labelledby={headingId}>
        <WtTable aria-labelledby={headingId}>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{rowHeader}</TableHead>
              <TableHead scope="col" className="hidden w-full min-w-40 sm:table-cell">
                <span className="flex justify-between font-normal tabular-nums" aria-hidden><span>0</span><span>{NUMBER.format(end)}{unit}</span></span>
              </TableHead>
              {series.map(({ label, color }) => (
                <TableHead key={label} scope="col" className="text-right">
                  <span className="inline-flex items-center gap-1.5">{stacked ? <span className={cn("size-2 rounded-full", FILL[color])} aria-hidden /> : null}{label}</span>
                </TableHead>
              ))}
              {extraHeaders.map((header) => <TableHead key={header} scope="col" className="text-right">{header}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child_th]:border-b-0">
            {shown.map((row) => (
              <TableRow key={row.key}>
                <TableHead scope="row" className="min-w-36 max-w-64 whitespace-normal bg-transparent text-sm font-medium text-wt-text sm:min-w-44">
                  {row.name ?? row.label}
                  <span className="mt-1 block sm:hidden"><Bar values={row.values} series={series} max={end} /></span>
                </TableHead>
                {cells(row)}
              </TableRow>
            ))}
            {footer ? (
              <TableRow className="bg-wt-surface-2 font-semibold">
                <TableHead scope="row" className="text-sm font-semibold text-wt-text">{footer.label}</TableHead>
                <TableCell className="hidden sm:table-cell" />
                {series.map(({ label }, i) => <TableCell key={label} className="text-right font-semibold tabular-nums">{NUMBER.format(footer.values[i])}{unit}</TableCell>)}
                {extraHeaders.map((header, i) => <TableCell key={header} className="text-right font-semibold tabular-nums">{footer.extra?.[i]}</TableCell>)}
              </TableRow>
            ) : null}
          </TableBody>
        </WtTable>
      </div>
      {rows.length > REPORT_CHART_ROWS ? (
        <div className="border-t border-wt-border px-2 py-1">
          <Button type="button" size="sm" variant="ghost" aria-expanded={expanded} onClick={() => setExpanded((open) => !open)}>{expanded ? COPY.showFewer : COPY.showAll(rows.length)}</Button>
        </div>
      ) : null}
    </section>
  );
}
