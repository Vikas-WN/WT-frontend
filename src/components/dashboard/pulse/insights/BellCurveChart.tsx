"use client";

import { pulseRatingLabel, pulseRatingShort } from "@/constants/pulseRatings";
import { useElementWidth } from "@/hooks/useElementWidth";
import { cn } from "@/lib/utils";
import { plural, share, type Level } from "@/utils/pulse/insightsReading";
import { smoothPath } from "@/utils/pulse/smoothPath";

// Drawn at the card's real width and this fixed height, so the chart (and its text) stays the same size on wide screens.
const H = 300;
const MIN_W = 320;
const PAD = { left: 44, right: 12, top: 30, bottom: 48 };

const FILL: Record<Level, string> = {
  1: "fill-wt-danger-solid",
  2: "fill-wt-warning-solid",
  3: "fill-wt-warning-solid",
  4: "fill-wt-success-solid",
  5: "fill-wt-success-solid",
};

/**
 * The bell curve over the five rating levels: a column for each level with the share (and number) of people in it, and a
 * smooth curve through those shares. It shows the group's real shape from the very first result.
 */
export function BellCurveChart({
  levels,
  label,
  className,
}: {
  /** Poor Performance to Exceptional; `share` is of the people with a result. */
  levels: readonly { level: Level; count: number; share: number }[];
  /** Who this is, for screen readers ("B7L"). */
  label: string;
  className?: string;
}) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const total = levels.reduce((n, l) => n + l.count, 0);
  const W = Math.max(width, MIN_W);
  const plot = W - PAD.left - PAD.right;
  const slot = plot / levels.length;
  const centre = (i: number) => PAD.left + slot * (i + 0.5);
  // The next multiple of 20% above the tallest level, so its label always fits.
  const top = Math.min(1, Math.max(0.2, Math.ceil(Math.max(...levels.map((l) => l.share)) * 5) / 5));
  const y = (value: number) => H - PAD.bottom - (value / top) * (H - PAD.top - PAD.bottom);
  const base = y(0);
  const ticks = Array.from({ length: Math.round(top * 5) + 1 }, (_, i) => i / 5);
  const curve = smoothPath([
    { x: PAD.left, y: base },
    ...levels.map((l, i) => ({ x: centre(i), y: y(l.share) })),
    { x: W - PAD.right, y: base },
  ]);

  return (
    <figure className={className}>
      <div ref={ref} className="w-full" style={{ height: H }}>
        {width > 0 ? (
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            className="block max-w-full"
            role="img"
            aria-label={`Bell curve for ${label}: ${levels.map((l) => `${pulseRatingLabel(l.level)} ${share(l.count, total)}`).join(", ")}`}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-wt-border" strokeDasharray={t === 0 ? undefined : "3 4"} />
                <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-wt-text-muted text-xs">
                  {Math.round(t * 100)}%
                </text>
              </g>
            ))}
            {levels.map((l, i) => {
              const barWidth = Math.min(84, slot * 0.56);
              return (
                <g key={l.level}>
                  <rect x={centre(i) - barWidth / 2} y={y(l.share)} width={barWidth} height={base - y(l.share)} rx={3} className={cn(FILL[l.level], "opacity-35")}>
                    <title>{`${pulseRatingLabel(l.level)}: ${plural(l.count, "person", "people")} (${share(l.count, total)})`}</title>
                  </rect>
                  <text x={centre(i)} y={H - 28} textAnchor="middle" className={cn("text-xs font-semibold", l.count ? "fill-wt-text" : "fill-wt-text-muted")}>
                    {pulseRatingShort(l.level)}
                  </text>
                  <text x={centre(i)} y={H - 12} textAnchor="middle" className="fill-wt-text-muted text-xs">
                    {plural(l.count, "person", "people")}
                  </text>
                </g>
              );
            })}
            <path d={`${curve}Z`} className="fill-wt-brand opacity-10" />
            <path d={curve} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-wt-brand" />
            {levels.map((l, i) => (
              <g key={l.level}>
                <circle cx={centre(i)} cy={y(l.share)} r={4.5} className={cn(FILL[l.level], "stroke-wt-surface-1")} strokeWidth={2} />
                {l.count ? (
                  <text x={centre(i)} y={y(l.share) - 11} textAnchor="middle" className="fill-wt-text text-sm font-semibold">
                    {share(l.count, total)}
                  </text>
                ) : null}
              </g>
            ))}
          </svg>
        ) : null}
      </div>
    </figure>
  );
}
