import { TrendChart, type TrendPoint } from "@/components/dashboard/pulse/insights/TrendChart";
import { ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { SummaryStrip, type SummaryItem } from "@/components/dashboard/ui/SummaryStrip";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import type { AllTimeKpiSummary, MonthKpiPoint } from "@/types/kpi";
import { shiftMonth } from "@/utils/pulseMonth";

function scoreCell(value: number | null): string {
  return value == null ? "—" : value.toFixed(2);
}

/** The 12 months ending at the latest reviewed month, with a gap where a month has nothing. */
function last12Months(months: readonly MonthKpiPoint[]): TrendPoint[] {
  if (months.length === 0) return [];
  const byMonth = new Map(months.map((m) => [m.month, m]));
  const latest = months[months.length - 1].month;
  return Array.from({ length: 12 }, (_, i) => shiftMonth(latest, i - 11)).map((month) => {
    const point = byMonth.get(month);
    return { month, employee: point?.employee_rating ?? null, manager: point?.manager_rating ?? null, final: point?.admin_rating ?? null };
  });
}

/** One line per six-month cycle for the employee: their result once the cycle has ended, never a monthly score. */
function MyCycles({ cycles }: { cycles: AllTimeKpiSummary["cycles"] }) {
  return (
    <section aria-label="Six-month results" className="space-y-3">
      <SectionHeading title="Six-month results" description="Your score is shared once per six-month cycle (May to October, November to April), after the cycle ends. Monthly scores are not shown." />
      <ul className={ROWS_PANE_CLASS}>
        {cycles.map((cycle) => (
          <li key={cycle.cycle_key} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2.5 text-sm">
            <span>
              <span className="block font-medium text-wt-text">{cycle.cycle_label}</span>
              <span className="block text-xs text-wt-text-muted">{cycle.months_reviewed ?? 0} of 6 months reviewed</span>
            </span>
            {cycle.six_month_result == null ? (
              <span className="text-wt-text-muted">Shared after this cycle ends</span>
            ) : (
              <span className="text-right">
                <span className="block text-base font-semibold tabular-nums text-wt-text">{cycle.six_month_result.toFixed(2)}</span>
                {cycle.promotion_eligible ? <span className="block text-xs text-wt-success">Promotion eligible</span> : null}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every cycle of one person, for HR and admins. */
function CycleTable({ cycles }: { cycles: AllTimeKpiSummary["cycles"] }) {
  return (
    <section aria-label="By cycle" className="space-y-3">
      <SectionHeading title="By cycle" description="A six-month result is the average of the monthly final scores inside that cycle." />
      <div className="overflow-x-auto rounded-xl border border-wt-border bg-wt-surface-1">
        <WtTable>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Cycle</TableHead>
              <TableHead>Submissions</TableHead>
              <TableHead>Self rating</TableHead>
              <TableHead>Manager rating</TableHead>
              <TableHead>Six-month result</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cycles.map((cycle) => (
              <TableRow key={cycle.cycle_key}>
                <TableCell>
                  <span className="block font-medium text-wt-text">{cycle.cycle_label}</span>
                  <span className="block text-xs text-wt-text-muted">{cycle.months_reviewed ?? 0} of 6 months reviewed</span>
                </TableCell>
                <TableCell>{cycle.submissions}</TableCell>
                <TableCell>{cycle.employee_rating_display ?? "—"}</TableCell>
                <TableCell>{cycle.manager_rating_display ?? "—"}</TableCell>
                <TableCell>
                  <span className="font-semibold tabular-nums">{scoreCell(cycle.six_month_result ?? cycle.admin_rating_average)}</span>
                  {cycle.promotion_eligible ? <span className="block text-xs text-wt-success">Promotion eligible</span> : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </div>
    </section>
  );
}

/**
 * The all-time summary. `forEmployee` is the employee's own view: no scores at all (the API sends none), only rating
 * names, how many months were reviewed, and each six-month result once its cycle has ended.
 */
export function SummarySection({ summary, forEmployee = false }: { summary: AllTimeKpiSummary; forEmployee?: boolean }) {
  const trend = forEmployee ? [] : last12Months(summary.months ?? []);
  const items: SummaryItem[] = [
    ...(forEmployee ? [] : [{ id: "final", label: "Final score", value: scoreCell(summary.admin_rating_average), hint: "Average of approved reviews" }]),
    { id: "self", label: forEmployee ? "Your rating" : "Self rating", value: summary.employee_rating_display ?? "—", hint: forEmployee ? undefined : `${scoreCell(summary.all_time_kpi_average)} KPI average` },
    { id: "manager", label: "Manager rating", value: summary.manager_rating_display ?? "—", hint: forEmployee ? undefined : `${scoreCell(summary.all_time_manager_kpi_average)} KPI average` },
    { id: "reviewed", label: "Reviewed", value: `${summary.reviewed_submissions} of ${summary.total_submissions}`, hint: "submissions" },
  ];
  return (
    <div className="space-y-5">
      <SummaryStrip label="All-time KPI summary" items={items} />
      {forEmployee ? <MyCycles cycles={summary.cycles} /> : null}
      {trend.length > 0 ? (
        <section aria-label="Last 12 months">
          <SectionHeading title="Last 12 months" description="Self rating, manager rating and final score for each reviewed month." />
          <TrendChart points={trend} className="mt-3" />
        </section>
      ) : null}
      {summary.cycles.length > 0 && !forEmployee ? <CycleTable cycles={summary.cycles} /> : null}
    </div>
  );
}
