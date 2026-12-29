"use client";

import { useState, type PointerEvent } from "react";

import { CHART, ChartGrid, ChartLegend, ChartTable, ChartTip } from "@/components/dashboard/spaces/reports/ChartParts";
import { REPORT_COPY as COPY, type ReportMeasure } from "@/constants/spaces";
import { useElementWidth } from "@/hooks/useElementWidth";
import type { BurndownDay } from "@/types/space";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { axisSteps, chartNumber, labelEvery } from "@/utils/chartScale";

/** What was left each evening, beside a steady pace. The line stops at today. */
export function BurndownChart({ days, measure }: { days: readonly BurndownDay[]; measure: ReportMeasure }) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  // UI state: the day under the pointer.
  const [at, setAt] = useState<number | null>(null);
  const points = days.map((day) => ({ day: day.day, pace: measure === "points" ? day.ideal_points : day.ideal_tickets, left: day.left?.[measure] ?? null }));
  const steps = axisSteps(Math.max(...points.map((point) => Math.max(point.pace, point.left ?? 0)), 0));
  const base = CHART.height - CHART.bottom;
  const inner = Math.max(width - CHART.left - CHART.right, 1);
  const x = (index: number) => CHART.left + (points.length < 2 ? inner / 2 : (index / (points.length - 1)) * inner);
  const y = (value: number) => base - (value / steps[steps.length - 1]) * (base - CHART.top);
  const line = (values: readonly (number | null)[]) => values.map((value, index) => (value === null ? "" : `${index === 0 || values[index - 1] === null ? "M" : "L"}${x(index).toFixed(1)},${y(value).toFixed(1)}`)).join("");
  const every = labelEvery(points.length, inner, 52);
  const last = points.findLastIndex((point) => point.left !== null);
  const near = at === null ? undefined : points[at];

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const from = event.clientX - event.currentTarget.getBoundingClientRect().left - CHART.left;
    setAt(Math.min(points.length - 1, Math.max(0, Math.round((from / inner) * (points.length - 1)))));
  };

  return (
    <div>
      <div ref={ref} className="relative" style={{ height: CHART.height }} onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => setAt(null)}>
        {width > 0 ? (
          <svg width={width} height={CHART.height} role="img" aria-label={COPY.chart(COPY.burndown)} className="block">
            <ChartGrid steps={steps} width={width} y={y} />
            {points.map((point, index) => (index % every === 0 ? <text key={point.day} x={x(index)} y={CHART.height - 8} textAnchor="middle" className="fill-wt-text-muted text-xs">{point.day.slice(0, 5)}</text> : null))}
            {at !== null ? <line x1={x(at)} x2={x(at)} y1={CHART.top} y2={base} className="stroke-wt-border-hi" /> : null}
            <path d={line(points.map((point) => point.pace))} fill="none" strokeWidth={2} strokeDasharray="4 4" className="stroke-wt-text-muted" />
            <path d={line(points.map((point) => point.left))} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-wt-chart-1" />
            {[last, at].map((index, which) => {
              const left = index === null ? null : points[index]?.left ?? null;
              return index === null || left === null ? null : <circle key={which} cx={x(index)} cy={y(left)} r={4.5} strokeWidth={2} className="fill-wt-chart-1 stroke-wt-surface-1" />;
            })}
          </svg>
        ) : null}
        {near && at !== null ? <ChartTip x={x(at)} width={width} title={formatApiDateDisplay(near.day)} rows={[...(near.left === null ? [] : [{ label: COPY.left, value: chartNumber(near.left) }]), { label: COPY.steady, value: chartNumber(near.pace) }]} /> : null}
      </div>
      <ChartLegend items={[
        { label: COPY.left, mark: <span aria-hidden className="h-0.5 w-5 rounded bg-wt-chart-1" /> },
        { label: COPY.steady, mark: <span aria-hidden className="w-5 border-t-2 border-dashed border-wt-text-muted" /> },
      ]} />
      <ChartTable heads={[COPY.day, COPY.left, COPY.steady]} rows={points.map((point) => [formatApiDateDisplay(point.day), point.left === null ? COPY.nothing : chartNumber(point.left), chartNumber(point.pace)])} />
    </div>
  );
}
