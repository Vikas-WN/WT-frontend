"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronDown } from "lucide-react";

import { LEVEL_TONE } from "@/components/dashboard/pulse/employee/ratingTone";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import { formatWeight } from "@/utils/kpiParameters";
import { buildComparison, comparisonSummary, type ComparisonRow, type ComparisonSection } from "@/utils/ratingsComparison";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { Checkbox } from "@/components/ui/checkbox";

/** A level as a coloured dot and its name ("Meets Expectations"), or "Not rated". */
export function LevelBadge({ rating, strong = false }: { rating: number | null; strong?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm", strong ? "font-semibold text-wt-text" : "font-medium text-wt-text")}>
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", rating ? LEVEL_TONE[rating]?.bar : "bg-wt-border-md")} />
      {rating ? pulseRatingLabel(rating) : <span className="font-normal text-wt-text-faint">Not rated</span>}
    </span>
  );
}

function GapTag({ gap }: { gap: number | null }) {
  if (gap == null || gap === 0) return null;
  const up = gap > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
        up ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
      )}
      title={up ? "The manager rated this higher than the employee" : "The manager rated this lower than the employee"}
    >
      {up ? <ArrowUpRight className="size-3" aria-hidden /> : <ArrowDownRight className="size-3" aria-hidden />}
      {up ? "Higher" : "Lower"}
    </span>
  );
}

function Reason({ text }: { text: string }) {
  return text.trim() ? (
    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-wt-text-muted [overflow-wrap:anywhere]">{text}</p>
  ) : (
    <p className="mt-1 text-xs text-wt-text-faint">No reason given.</p>
  );
}

function Line({ row }: { row: ComparisonRow }) {
  return (
    <li className={cn("grid grid-cols-1 gap-3 px-4 py-3.5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)]", row.gap ? "bg-amber-500/[0.04]" : null)}>
      <div className="min-w-0">
        <p className="text-sm font-medium text-wt-text">{row.label}</p>
        {row.covers.length ? <p className="mt-0.5 text-xs text-wt-text-faint">{row.covers.join(" · ")}</p> : null}
      </div>
      <div className="min-w-0 rounded-xl border border-wt-border bg-wt-surface-2/40 p-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-wt-text-faint md:sr-only">Employee</p>
        <LevelBadge rating={row.employee} />
        <Reason text={row.employeeWhy} />
      </div>
      <div className="min-w-0 rounded-xl border border-wt-border bg-wt-surface-1 p-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-wt-text-faint md:sr-only">Manager</p>
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge rating={row.manager} strong />
          <GapTag gap={row.gap} />
        </div>
        <Reason text={row.managerWhy} />
      </div>
    </li>
  );
}

function averageLabel(value: number | null): string {
  return value == null ? "—" : pulseRatingLabel(Math.round(value));
}

function Section({ section, onlyDifferences }: { section: ComparisonSection; onlyDifferences: boolean }) {
  const [open, setOpen] = useState(true);
  const rows = onlyDifferences ? section.rows.filter((r) => r.gap != null && r.gap !== 0) : section.rows;
  if (onlyDifferences && rows.length === 0) return null;
  return (
    <section className="overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 bg-wt-surface-2/50 px-4 py-3 text-left hover:bg-wt-surface-2"
      >
        <ChevronDown className={cn("size-4 text-wt-text-muted transition-transform", !open && "-rotate-90")} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="text-sm font-semibold text-wt-text">{section.title}</span>
          {section.weight != null ? <span className="ml-2 text-xs text-wt-text-muted">{formatWeight(section.weight)}</span> : null}
          <span className="ml-2 text-xs text-wt-text-faint">
            {section.rows.length} {section.kind === "kpi" ? (section.rows.length === 1 ? "KPI" : "KPIs") : section.rows.length === 1 ? "theme" : "themes"}
          </span>
        </span>
        <span className="text-xs text-wt-text-muted">
          Employee <span className="font-semibold text-wt-text">{averageLabel(section.employeeAverage)}</span>
          <span className="mx-1.5 text-wt-text-faint">·</span>
          Manager <span className="font-semibold text-wt-text">{averageLabel(section.managerAverage)}</span>
        </span>
        {section.differences ? (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            {section.differences} differ
          </span>
        ) : null}
      </button>
      {open ? (
        <>
          <div className="hidden border-y border-wt-border px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-wt-text-faint md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-3">
            <span>{section.kind === "kpi" ? "KPI" : "Theme"}</span>
            <span>Employee</span>
            <span>Manager</span>
          </div>
          <ul className="divide-y divide-wt-border">
            {rows.map((row) => (
              <Line key={row.key} row={row} />
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

/** Employee vs manager, side by side: KPIs by parameter, Webknot values by theme, differences highlighted. */
export function RatingsComparison({ submission }: { submission: MonthlySubmissionItem }) {
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const sections = useMemo(
    () =>
      buildComparison({
        kpis: submission.kpi_details,
        values: submission.value_details,
        employeeKpi: new Map(submission.kpi_ratings.map((r) => [r.kpi_id, { rating: r.rating, comment: r.comment ?? "" }])),
        employeeValue: new Map(submission.value_ratings.map((r) => [r.value_id, { rating: r.rating, comment: r.comment ?? "" }])),
        managerKpi: submission.manager_evaluation?.kpi_ratings ?? {},
        managerKpiWhy: submission.manager_evaluation?.kpi_comments ?? {},
        managerValue: submission.manager_evaluation?.value_ratings ?? {},
        managerValueWhy: submission.manager_evaluation?.value_comments ?? {},
      }),
    [submission]
  );
  const summary = comparisonSummary(sections);
  if (sections.length === 0) return <p className="text-sm text-wt-text-muted">Nothing was rated on this review.</p>;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-wt-text-muted">
          {!sections.some((sec) => sec.rows.some((r) => r.manager != null))
            ? sections.some((sec) => sec.rows.some((r) => r.employee != null))
              ? "The manager hasn't rated this yet."
              : "Nothing has been rated yet."
            : summary.differences === 0
            ? "The manager agreed with every rating."
            : `The manager differs on ${summary.differences} of ${summary.rows}${
                summary.averageGap != null && Math.abs(summary.averageGap) >= 0.05
                  ? `, ${Math.abs(summary.averageGap).toFixed(1)} level${Math.abs(summary.averageGap) >= 1.05 ? "s" : ""} ${summary.averageGap > 0 ? "higher" : "lower"} on average`
                  : ""
              }.`}
        </p>
        {summary.differences > 0 ? (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-wt-text-muted">
            <Checkbox checked={onlyDifferences} onCheckedChange={(next) => setOnlyDifferences(next === true)}  />
            Only show differences
          </label>
        ) : null}
      </div>
      {sections.map((section) => (
        <Section key={section.key} section={section} onlyDifferences={onlyDifferences} />
      ))}
    </div>
  );
}
