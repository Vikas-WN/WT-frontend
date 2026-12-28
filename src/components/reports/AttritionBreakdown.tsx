import { BarTable } from "@/components/reports/parts/BarTable";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ATTRITION_COPY as COPY } from "@/constants/reports";
import type { AttritionReport } from "@/types/reports";

const SERIES = [{ label: COPY.leavers, color: "one" }] as const;

/** Leavers by how long they stayed, role, manager and skill. The four scales are the same, so bars compare across tables. */
export function AttritionBreakdown({ report }: { report: AttritionReport }) {
  const { overall, tenure, roles, managers, skills } = report;
  if (overall.number_of_exits === 0) return <EmptyState title={COPY.empty} description={COPY.emptyHint} />;

  const max = Math.max(1, ...tenure.buckets.map((row) => row.number_of_employees), ...roles.map((row) => row.exit_count), ...managers.map((row) => row.exit_count), ...skills.map((row) => row.exit_count));
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <BarTable
        title={COPY.tenureChart}
        rowHeader={COPY.bucket}
        series={SERIES}
        max={max}
        rows={tenure.buckets.map((row) => ({ key: row.tenure_bucket, label: row.tenure_bucket, name: <>{row.tenure_bucket}<span className="block text-xs font-normal text-wt-text-muted">{row.range_days}</span></>, values: [row.number_of_employees] }))}
      />
      <BarTable title={COPY.roles} rowHeader={COPY.role} series={SERIES} max={max} rows={roles.map((row) => ({ key: row.role_or_designation, label: row.role_or_designation, values: [row.exit_count] }))} />
      <BarTable title={COPY.managers} rowHeader={COPY.manager} series={SERIES} max={max} rows={managers.map((row) => ({ key: row.reporting_manager, label: row.reporting_manager, values: [row.exit_count] }))} />
      {skills.length ? <BarTable title={COPY.skills} rowHeader={COPY.skill} series={SERIES} max={max} rows={skills.map((row) => ({ key: row.critical_skill, label: row.critical_skill, values: [row.exit_count] }))} /> : <p className="py-2 text-sm text-wt-text-muted">{COPY.noSkills}</p>}
    </div>
  );
}
