"use client";

import { Tooltip } from "@/components/ui/tooltip";
import { CHART_TOOLTIP_DELAY_MS, TREND_LINE_CLASS } from "@/constants/homeAnalytics";
import { useElementWidth } from "@/hooks/useElementWidth";
import { cn } from "@/lib/utils";

export interface TrendPoint {
  id: string;
  label: string;
  detail: string;
  /** One value per series; null leaves a gap in that line. */
  values: readonly (number | null)[];
}

const HEIGHT = 200;
const PAD = { left: 40, top: 12, bottom: 26 };
const GRID_LINES = 4;
const MIN_SLOT = 24;

type TrendLinesProps = {
  label: string;
  series: readonly string[];
  points: readonly TrendPoint[];
  /** Top of the scale, in percent. */
  max: number;
  /** Everything after this point is still to come. */
  now: { index: number; label: string };
  selected?: string;
  onSelect: (id: string) => void;
};

/** Lines over time. Each period is one wide target: point at it for its values, press it to filter by it. */
export function TrendLines({ label, series, points, max, now, selected, onSelect }: TrendLinesProps) {
  const { ref, width: room } = useElementWidth<HTMLDivElement>();
  // Wide enough to touch each period; on a phone a long period scrolls sideways.
  const width = room > 0 ? Math.max(room, PAD.left + points.length * MIN_SLOT) : 0;
  const slot = (width - PAD.left) / Math.max(points.length, 1);
  const x = (index: number) => PAD.left + slot * (index + 0.5);
  const y = (value: number) => PAD.top + (1 - Math.min(value, max) / max) * (HEIGHT - PAD.top - PAD.bottom);
  const path = (line: number) =>
    points.reduce((d, { values }, index) => {
      const value = values[line];
      if (value === null) return d;
      return `${d}${index > 0 && points[index - 1].values[line] !== null ? "L" : "M"}${x(index).toFixed(1)},${y(value).toFixed(1)}`;
    }, "");
  const everyNth = Math.ceil(56 / Math.max(slot, 1));

  return (
    <>
      <div ref={ref} role="group" aria-label={label} className="mt-2 w-full overflow-x-auto overflow-y-hidden" style={{ minHeight: HEIGHT }}>
        {width > 0 ? (
          <div className="relative" style={{ width, height: HEIGHT }}>
            <svg width={width} height={HEIGHT} aria-hidden className="block">
              <rect x={x(now.index) + slot / 2} y={PAD.top} width={Math.max(width - x(now.index) - slot / 2, 0)} height={HEIGHT - PAD.top - PAD.bottom} className="fill-wt-surface-2" />
              {Array.from({ length: GRID_LINES + 1 }, (_, index) => (max / GRID_LINES) * index).map((value) => (
                <g key={value}>
                  <line x1={PAD.left} x2={width} y1={y(value)} y2={y(value)} className="stroke-wt-border" />
                  <text x={PAD.left - 6} y={y(value) + 4} textAnchor="end" className="fill-wt-text-muted text-xs">{Math.round(value)}%</text>
                </g>
              ))}
              {points.map((point, index) => (index % everyNth === 0 ? <text key={point.id} x={x(index)} y={HEIGHT - 8} textAnchor="middle" className="fill-wt-text-muted text-xs">{point.label}</text> : null))}
              {now.index < points.length - 1 ? <text x={x(now.index) + slot / 2 + 6} y={PAD.top + 12} className="fill-wt-text-muted text-xs">{now.label}</text> : null}
              {series.map((name, line) => <path key={name} d={path(line)} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={TREND_LINE_CLASS[line].stroke} />)}
              {points.map((point, index) => point.values.map((value, line) => (value === null ? null : <circle key={`${point.id}-${series[line]}`} cx={x(index)} cy={y(value)} r={selected === point.id ? 6 : 4} strokeWidth={2} className={cn(TREND_LINE_CLASS[line].fill, "stroke-wt-surface-1")} />)))}
            </svg>
            {points.map((point, index) => (
              <Tooltip key={point.id} delay={CHART_TOOLTIP_DELAY_MS} label={point.detail}>
                <button
                  type="button"
                  aria-label={point.detail}
                  aria-pressed={selected === point.id}
                  onClick={() => onSelect(point.id)}
                  style={{ left: x(index) - slot / 2, width: slot, top: PAD.top, bottom: PAD.bottom }}
                  className={cn("absolute cursor-pointer rounded-sm before:absolute before:inset-y-0 before:left-1/2 before:w-px before:bg-transparent hover:before:bg-wt-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand", selected === point.id && "bg-wt-brand/10")}
                />
              </Tooltip>
            ))}
          </div>
        ) : null}
      </div>
      <ul className="mt-2 flex flex-wrap gap-4 text-xs text-wt-text-muted">
        {series.map((name, line) => <li key={name} className="flex items-center gap-1.5"><span className={cn("h-0.5 w-4 rounded", TREND_LINE_CLASS[line].swatch)} aria-hidden />{name}</li>)}
      </ul>
    </>
  );
}
