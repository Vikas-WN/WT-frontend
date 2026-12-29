"use client";

import { useState } from "react";

import { CHART, ChartGrid, ChartLegend, ChartTable, ChartTip } from "@/components/dashboard/spaces/reports/ChartParts";
import { REPORT_COPY as COPY } from "@/constants/spaces";
import { useElementWidth } from "@/hooks/useElementWidth";
import { axisSteps, chartNumber, labelEvery } from "@/utils/chartScale";

export interface PairRow {
  id: string;
  /** Under the bars, short. */
  label: string;
  /** In full, at the pointer and in the table. */
  name: string;
  first: number;
  second: number;
}

const MAX_BAR = 22;
const GAP = 2;

/** A bar from the base line with a round top. */
function bar(x: number, y: number, width: number, base: number): string {
  const round = Math.min(4, width / 2, base - y);
  return `M${x},${base}V${y + round}Q${x},${y} ${x + round},${y}H${x + width - round}Q${x + width},${y} ${x + width},${y + round}V${base}Z`;
}

/** Two amounts side by side, for each sprint or week. */
export function PairChart({ title, head, first, second, rows }: { title: string; head: string; first: string; second: string; rows: readonly PairRow[] }) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  // UI state: the pair under the pointer.
  const [at, setAt] = useState<number | null>(null);
  const steps = axisSteps(Math.max(...rows.map((row) => Math.max(row.first, row.second)), 0));
  const base = CHART.height - CHART.bottom;
  const y = (value: number) => base - (value / steps[steps.length - 1]) * (base - CHART.top);
  const inner = width - CHART.left - CHART.right;
  const slot = inner / rows.length;
  const size = Math.max(2, Math.min(MAX_BAR, slot * 0.36));
  const middle = (index: number) => CHART.left + slot * (index + 0.5);
  const every = labelEvery(rows.length, inner, 56);
  const near = at === null ? undefined : rows[at];

  return (
    <div>
      <div ref={ref} className="relative" style={{ height: CHART.height }} onPointerLeave={() => setAt(null)}>
        {width > 0 ? (
          <svg width={width} height={CHART.height} role="img" aria-label={COPY.chart(title)} className="block">
            <ChartGrid steps={steps} width={width} y={y} />
            {rows.map((row, index) => (
              <g key={row.id}>
                {at === index ? <rect x={middle(index) - slot / 2} y={CHART.top} width={slot} height={base - CHART.top} className="fill-wt-surface-3" /> : null}
                {row.first > 0 ? <path d={bar(middle(index) - size - GAP / 2, y(row.first), size, base)} className="fill-wt-chart-1" /> : null}
                {row.second > 0 ? <path d={bar(middle(index) + GAP / 2, y(row.second), size, base)} className="fill-wt-chart-2" /> : null}
                {index % every === 0 ? <text x={middle(index)} y={CHART.height - 8} textAnchor="middle" className="fill-wt-text-muted text-xs">{row.label}</text> : null}
                <rect x={middle(index) - slot / 2} y={0} width={slot} height={CHART.height} fill="transparent" onPointerEnter={() => setAt(index)} onPointerDown={() => setAt(index)} />
              </g>
            ))}
          </svg>
        ) : null}
        {near && at !== null ? <ChartTip x={middle(at)} width={width} title={near.name} rows={[{ label: first, value: chartNumber(near.first) }, { label: second, value: chartNumber(near.second) }]} /> : null}
      </div>
      <ChartLegend items={[{ label: first, mark: <span aria-hidden className="size-2.5 rounded-sm bg-wt-chart-1" /> }, { label: second, mark: <span aria-hidden className="size-2.5 rounded-sm bg-wt-chart-2" /> }]} />
      <ChartTable heads={[head, first, second]} rows={rows.map((row) => [row.name, chartNumber(row.first), chartNumber(row.second)])} />
    </div>
  );
}
