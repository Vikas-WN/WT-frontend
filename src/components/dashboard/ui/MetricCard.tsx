import type { ComponentType, ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatUILabel } from "@/utils/titleCase";
import { CONTENT_CARD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { cn } from "@/lib/utils";

export type MetricTrend = {
  direction: "up" | "down" | "flat";
  label: string;
  /** "up"=good news framed positive (emerald), "down"=bad news framed negative
   *  (rose) — independent of arrow direction, since "down" isn't always bad
   *  (e.g. fewer pending approvals). Defaults to a neutral tone when omitted. */
  tone?: "positive" | "negative" | "neutral";
};

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus } as const;
const TREND_TONE_CLASS = {
  positive: "text-emerald-700 dark:text-emerald-400",
  negative: "text-rose-700 dark:text-rose-400",
  neutral: "text-wt-text-muted",
} as const;

/**
 * One headline fact. `value` is a number (formatted, large) or any node: a phrase ("Tightly grouped"), a status or
 * rating pill. `hint` says what the number is measured against ("of 12 people", "needs 4.0 or more"). Keep a row to
 * four of these at most (docs/UI_FOUNDATION.md).
 */
export function MetricCard({
  label,
  value,
  loading = false,
  icon: Icon,
  trend,
  hint,
}: {
  label: string;
  value: number | ReactNode;
  loading?: boolean;
  icon?: ComponentType<{ className?: string }>;
  /** Optional delta/trend chip shown under the value, e.g. "+3 this week". */
  trend?: MetricTrend;
  /** Context under the value: "of 12 people", "needs 4.0 (Above Expectations)". */
  hint?: ReactNode;
}) {
  const TrendIcon = trend ? TREND_ICON[trend.direction] : null;
  return (
    <article
      className={cn(
        CONTENT_CARD_CLASS,
        "wt-metric group/metric relative p-5 transition-[border-color,box-shadow] duration-[var(--wt-duration)] ease-[var(--wt-ease)] sm:p-6"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-wt-text-muted">{formatUILabel(label)}</p>
        {Icon ? (
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--wt-brand-soft)] text-[var(--wt-brand)] transition-transform duration-[var(--wt-duration)] ease-[var(--wt-ease)] group-hover/metric:scale-105">
            <Icon className="size-4.5" aria-hidden />
          </span>
        ) : null}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-9 w-24" />
      ) : (
        <>
          {typeof value === "number" ? (
            <p className="mt-4 font-[family-name:var(--font-brand)] text-3xl font-semibold tracking-[-0.02em] text-wt-text tabular-nums">
              {value.toLocaleString()}
            </p>
          ) : (
            <div className="mt-4 flex min-h-9 items-center text-base font-semibold text-wt-text">{value}</div>
          )}
          {hint ? <p className="mt-1 text-xs text-wt-text-faint">{hint}</p> : null}
          {trend ? (
            <p
              className={cn(
                "mt-1.5 flex items-center gap-1 text-xs font-medium",
                TREND_TONE_CLASS[trend.tone ?? "neutral"]
              )}
            >
              {TrendIcon ? <TrendIcon className="size-3.5" aria-hidden /> : null}
              {trend.label}
            </p>
          ) : null}
        </>
      )}
    </article>
  );
}
