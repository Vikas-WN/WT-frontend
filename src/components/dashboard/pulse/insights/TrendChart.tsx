"use client";

import { useElementWidth } from "@/hooks/useElementWidth";
import { pulseRatingShort } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import { formatMonthLabel } from "@/utils/pulseMonth";

export interface TrendPoint {
  month: string;
  employee: number | null;
  manager: number | null;
  final: number | null;
}

// Drawn at the card's real width and this fixed height, so the chart (and its text) stays the same size on wide screens.
const H = 220;
const MIN_W = 360;
const PAD = { left: 52, right: 14, top: 14, bottom: 34 };
const MIN = 1;
const MAX = 5;

const SERIES = [
  { key: "employee", label: "Self rating", stroke: "stroke-wt-success-solid", fill: "fill-wt-success-solid", dash: "5 4" },
  { key: "manager", label: "Manager rating", stroke: "stroke-wt-warning-solid", fill: "fill-wt-warning-solid", dash: "2 4" },
  { key: "final", label: "Final score", stroke: "stroke-wt-brand", fill: "fill-wt-brand", dash: undefined },
] as const;

/** Self rating, manager rating and final score, month after month (a year at a glance). A line breaks where a month has
 *  no value, instead of pretending it was zero. */
export function TrendChart({ points, className }: { points: readonly TrendPoint[]; className?: string }) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  if (points.length === 0) return null;
  const W = Math.max(width, MIN_W);
  const x = (i: number) => PAD.left + (points.length === 1 ? (W - PAD.left - PAD.right) / 2 : (i / (points.length - 1)) * (W - PAD.left - PAD.right));
  const y = (value: number) => PAD.top + (1 - (value - MIN) / (MAX - MIN)) * (H - PAD.top - PAD.bottom);
  const anyData = points.some((p) => p.employee != null || p.manager != null || p.final != null);

  const segments = (key: (typeof SERIES)[number]["key"]) => {
    const out: string[] = [];
    let current = "";
    points.forEach((p, i) => {
      const v = p[key];
      if (v == null) {
        if (current) out.push(current);
        current = "";
        return;
      }
      current += `${current ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)} `;
    });
    if (current) out.push(current);
    return out;
  };

  return (
    <figure className={className}>
      <div ref={ref} className="w-full" style={{ height: H }}>
        {width > 0 ? (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block max-w-full" role="img" aria-label="Ratings by month">
            {[1, 2, 3, 4, 5].map((v) => (
              <g key={v}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="stroke-wt-border" strokeDasharray={v === 1 ? undefined : "3 4"} />
                <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="fill-wt-text-muted text-xs">
                  {pulseRatingShort(v)}
                </text>
              </g>
            ))}
            {points.map((p, i) => (
              <text key={p.month} x={x(i)} y={H - 12} textAnchor="middle" className="fill-wt-text-muted text-xs">
                {formatMonthLabel(p.month, "short").split(" ")[0]}
              </text>
            ))}
            {SERIES.map((s) =>
              segments(s.key).map((d, i) => (
                <path key={`${s.key}-${i}`} d={d} fill="none" strokeWidth={s.key === "final" ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={s.dash} className={s.stroke} />
              ))
            )}
            {SERIES.map((s) =>
              points.map((p, i) =>
                p[s.key] == null ? null : (
                  <circle key={`${s.key}-${p.month}`} cx={x(i)} cy={y(p[s.key] as number)} r={s.key === "final" ? 4 : 3} className={cn(s.fill, "stroke-wt-surface-1")} strokeWidth={1.5}>
                    <title>{`${formatMonthLabel(p.month)}, ${s.label}: ${(p[s.key] as number).toFixed(2)}`}</title>
                  </circle>
                )
              )
            )}
            {!anyData ? (
              <text x={W / 2} y={H / 2} textAnchor="middle" className="fill-wt-text-muted text-xs">
                No reviewed months in this period yet
              </text>
            ) : null}
          </svg>
        ) : null}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-wt-text-muted">
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <svg width="22" height="8" aria-hidden>
              <line x1="1" x2="21" y1="4" y2="4" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={s.dash} className={s.stroke} />
            </svg>
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
