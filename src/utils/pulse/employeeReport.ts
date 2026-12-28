import { statusMeta } from "@/components/dashboard/pulse/shared/submissionStatus";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import type { EmployeeSummary, MonthlySubmissionItem } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";
import type { PulseReport } from "@/utils/pulse/pulseExport";

export type BreakdownItem = {
  key: string;
  label: string;
  meta: string;
  self: number | null;
  manager: number | null;
  count: number;
};

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Every KPI/value rated in any cycle, with the employee's and manager's
 *  average rating across those cycles. */
export function perItemBreakdown(rows: MonthlySubmissionItem[]): BreakdownItem[] {
  const items = new Map<string, { label: string; meta: string; self: number[]; manager: number[]; cycles: Set<number> }>();
  const touch = (key: string, label: string, meta: string) => {
    let item = items.get(key);
    if (!item) {
      item = { label, meta, self: [], manager: [], cycles: new Set() };
      items.set(key, item);
    }
    return item;
  };
  for (const row of rows) {
    const selfKpi = new Map(row.kpi_ratings.map((r) => [r.kpi_id, r.rating]));
    const selfValue = new Map(row.value_ratings.map((r) => [r.value_id, r.rating]));
    for (const k of row.kpi_details) {
      const item = touch(`k${k.id}`, k.kpi_name, [k.parameter, "KPI"].filter(Boolean).join(" · "));
      const self = selfKpi.get(k.id);
      const mgr = row.manager_evaluation?.kpi_ratings[String(k.id)];
      if (self != null) item.self.push(self);
      if (mgr != null) item.manager.push(mgr);
      if (self != null || mgr != null) item.cycles.add(row.id);
    }
    for (const v of row.value_details) {
      const item = touch(`v${v.id}`, v.name, "Value");
      const self = selfValue.get(v.id);
      const mgr = row.manager_evaluation?.value_ratings[String(v.id)];
      if (self != null) item.self.push(self);
      if (mgr != null) item.manager.push(mgr);
      if (self != null || mgr != null) item.cycles.add(row.id);
    }
  }
  return Array.from(items.entries())
    .filter(([, i]) => i.cycles.size > 0)
    .map(([key, i]) => ({ key, label: i.label, meta: i.meta, self: avg(i.self), manager: avg(i.manager), count: i.cycles.size }));
}

/** An employee's KPI report: one section per month, each KPI and value with both ratings, plus the month's status
 *  and final score. Branded PDF or Excel (see utils/pulse/pulseExport). */
export function employeeReport(employee: EmployeeSummary, rows: MonthlySubmissionItem[]): PulseReport {
  const level = (n: number | undefined) => (n ? pulseRatingLabel(n) : "");
  return {
    title: `KPI report · ${employee.name}`,
    subtitle: [employee.emp_id, `${rows.length} ${rows.length === 1 ? "month" : "months"}`].filter(Boolean).join(" · "),
    fileName: `kpi-report-${employee.emp_id || employee.name}`,
    sections: rows.map((row) => {
      const selfKpi = new Map(row.kpi_ratings.map((r) => [r.kpi_id, r.rating]));
      const selfValue = new Map(row.value_ratings.map((r) => [r.value_id, r.rating]));
      return {
        title: `${formatMonthLabel(row.month)}`,
        summary: [
          ["Status", row.review_status ? statusMeta(row.review_status).label : ""],
          ["Final score", row.final_score != null ? String(row.final_score) : "—"],
          ["HR corrections", String(row.admin_edits?.length ?? 0)],
        ],
        columns: [
          { label: "Type", width: 0.6 },
          { label: "Item", width: 2.4 },
          { label: "Parameter / theme", width: 1.4 },
          { label: "Weight %", width: 0.7, align: "right" },
          { label: "Employee", width: 1.2 },
          { label: "Manager", width: 1.2 },
        ],
        rows: [
          ...row.kpi_details.map((k) => [
            "KPI",
            k.kpi_name,
            k.parameter ?? "",
            String(k.weightage),
            level(selfKpi.get(k.id)),
            level(row.manager_evaluation?.kpi_ratings[String(k.id)]),
          ]),
          ...row.value_details.map((v) => [
            "Value",
            v.name,
            v.evaluation_criteria ?? "",
            "",
            level(selfValue.get(v.id)),
            level(row.manager_evaluation?.value_ratings[String(v.id)]),
          ]),
        ],
      };
    }),
  };
}
