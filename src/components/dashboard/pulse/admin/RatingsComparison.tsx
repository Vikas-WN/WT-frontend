"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";

import { ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { LevelName } from "@/components/dashboard/pulse/shared/LevelName";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { cn } from "@/lib/utils";
import { formatWeight } from "@/utils/kpiParameters";
import { buildComparison, comparisonSummary, type ComparisonRow, type ComparisonSection } from "@/utils/ratingsComparison";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { Checkbox } from "@/components/ui/checkbox";

function Side({ who, rating, why, gap }: { who: string; rating: number | null; why: string; gap?: number | null }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-wt-text-muted md:sr-only">{who}</p>
      <p className="flex flex-wrap items-center gap-x-2">
        <LevelName rating={rating} />
        {gap ? <span className="text-xs font-medium text-wt-warning">{gap > 0 ? "Higher" : "Lower"}</span> : null}
      </p>
      <p className="mt-0.5 whitespace-pre-wrap text-sm text-wt-text-muted [overflow-wrap:anywhere]">{why.trim() || "No reason given."}</p>
    </div>
  );
}

const COLUMNS = "md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)]";

function Line({ row }: { row: ComparisonRow }) {
  return (
    <li className={cn("grid grid-cols-1 gap-x-6 gap-y-2 px-4 py-3", COLUMNS)}>
      <div className="min-w-0">
        <p className="text-sm font-medium text-wt-text">{row.label}</p>
        {row.covers.length ? <p className="mt-0.5 text-xs text-wt-text-muted">{row.covers.join(" · ")}</p> : null}
      </div>
      <Side who="Employee" rating={row.employee} why={row.employeeWhy} />
      <Side who="Manager" rating={row.manager} why={row.managerWhy} gap={row.gap} />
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
    <section aria-label={section.title}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn("grid w-full cursor-pointer grid-cols-1 items-center gap-x-6 gap-y-0.5 bg-wt-surface-2 px-4 py-2.5 text-left text-sm transition-colors hover:bg-wt-surface-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand", COLUMNS)}
      >
        <span className="flex min-w-0 items-start gap-2">
          <ChevronRight className={cn("mt-0.5 size-4 shrink-0 text-wt-text-muted transition-transform motion-reduce:transition-none", open && "rotate-90")} aria-hidden />
          <span className="min-w-0">
            <span className="font-semibold text-wt-text">{section.title}</span>
            <span className="block text-xs text-wt-text-muted">
              {section.weight != null ? `${formatWeight(section.weight)}, ` : ""}
              {section.rows.length} {section.kind === "kpi" ? (section.rows.length === 1 ? "KPI" : "KPIs") : section.rows.length === 1 ? "theme" : "themes"}
              {section.differences ? <span className="text-wt-warning">, {section.differences} {section.differences === 1 ? "differs" : "differ"}</span> : null}
            </span>
          </span>
        </span>
        <span className="text-wt-text-muted">Employee: {averageLabel(section.employeeAverage)}</span>
        <span className="text-wt-text-muted">Manager: {averageLabel(section.managerAverage)}</span>
      </button>
      {open ? <ul className="divide-y divide-wt-border border-t border-wt-border">{rows.map((row) => <Line key={row.key} row={row} />)}</ul> : null}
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
        <p className="text-sm text-wt-text-muted">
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
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-wt-text">
            <Checkbox checked={onlyDifferences} onCheckedChange={(next) => setOnlyDifferences(next === true)}  />
            Only show differences
          </label>
        ) : null}
      </div>
      <div className={ROWS_PANE_CLASS}>
        {sections.map((section) => (
          <Section key={section.key} section={section} onlyDifferences={onlyDifferences} />
        ))}
      </div>
    </div>
  );
}
