import type { ReactNode } from "react";

import { REPORT_COPY as COPY } from "@/constants/spaces";
import { cn } from "@/lib/utils";

export const CHART = { height: 220, left: 34, right: 24, top: 10, bottom: 26 } as const;

export function ChartGrid({ steps, width, y }: { steps: readonly number[]; width: number; y: (value: number) => number }) {
  return (
    <g aria-hidden>
      {steps.map((step) => (
        <g key={step}>
          <line x1={CHART.left} x2={width - CHART.right} y1={y(step)} y2={y(step)} className="stroke-wt-border" />
          <text x={CHART.left - 8} y={y(step) + 4} textAnchor="end" className="fill-wt-text-muted text-xs tabular-nums">{step}</text>
        </g>
      ))}
    </g>
  );
}

export function ChartLegend({ items }: { items: readonly { label: string; mark: ReactNode }[] }) {
  return (
    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-wt-text-muted">
      {items.map(({ label, mark }) => <span key={label} className="inline-flex items-center gap-1.5">{mark}{label}</span>)}
    </p>
  );
}

/** What stands at the pointer: beside it, and always inside the chart. */
export function ChartTip({ x, width, title, rows }: { x: number; width: number; title: string; rows: readonly { label: string; value: string }[] }) {
  const right = x > width / 2;
  return (
    <div aria-hidden style={right ? { right: width - x + 10 } : { left: x + 10 }} className="pointer-events-none absolute top-2 z-10 min-w-32 rounded-lg border border-wt-border-md bg-wt-surface-raised px-3 py-2 text-xs text-wt-text shadow-md">
      <p className="mb-1 font-medium">{title}</p>
      {rows.map(({ label, value }) => <p key={label} className="flex justify-between gap-4 text-wt-text-muted">{label}<span className="font-medium tabular-nums text-wt-text">{value}</span></p>)}
    </div>
  );
}

/** The same numbers as text, for a screen reader and for whoever wants them exactly. */
export function ChartTable({ heads, rows }: { heads: readonly string[]; rows: readonly (readonly string[])[] }) {
  return (
    <details className="mt-3 text-xs text-wt-text-muted">
      <summary className="w-fit cursor-pointer rounded outline-none hover:text-wt-text focus-visible:ring-2 focus-visible:ring-wt-brand">{COPY.table}</summary>
      <div tabIndex={0} className="mt-2 max-h-64 overflow-auto rounded-lg border border-wt-border">
        <table className="w-full tabular-nums">
          <thead className="sticky top-0 bg-wt-surface-2 text-left"><tr>{heads.map((head, index) => <th key={head} scope="col" className={cn("px-3 py-1.5 font-medium", index > 0 && "text-right")}>{head}</th>)}</tr></thead>
          <tbody className="divide-y divide-wt-border text-wt-text">{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index} className={cn("px-3 py-1.5", index > 0 && "text-right")}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
