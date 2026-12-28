import type { InsightsCycleReport, InsightsEmployee } from "@/types/kpi";
import { isMonthReport } from "@/utils/pulse/insightsReading";
import type { PulseReport } from "@/utils/pulse/pulseExport";

/** What one insights report is called: a month's final scores, or a cycle's six-month results. */
export function insightsHeading(report: InsightsCycleReport): string {
  return isMonthReport(report) ? `${report.cycle_label} final scores` : "Six-month results";
}

/** The results, departments and calibration of one insights report, as a PDF or Excel file. */
export function insightsReport(report: InsightsCycleReport): PulseReport {
  const month = isMonthReport(report);
  const heading = insightsHeading(report);
  return {
    title: `Pulse ${month ? "final scores" : "six-month results"}`,
    subtitle: report.cycle_label,
    fileName: `pulse-${report.cycle_key}-results`,
    sections: [
      {
        title: heading,
        summary: [
          ["Average", report.stats.mean?.toFixed(2) ?? "—"],
          ["Median", report.stats.median?.toFixed(2) ?? "—"],
          ["With a result", `${report.employees_with_result} of ${report.employees_total}`],
          ["Promotion-eligible", String(report.promotion_eligible_count)],
        ],
        columns: [
          { label: "Rank", width: 0.5, align: "right" },
          { label: "Employee", width: 2 },
          { label: "Employee ID" },
          { label: "Department", width: 1.4 },
          { label: "Band", width: 0.7 },
          { label: "Months", align: "right" },
          { label: "Self", align: "right" },
          { label: "Manager", align: "right" },
          { label: "Result", align: "right" },
          { label: "Percentile", align: "right" },
          { label: "Promotion" },
        ],
        rows: report.employees.map((e: InsightsEmployee, i: number) => [
          e.six_month_result == null ? "" : String(i + 1),
          e.name,
          e.emp_id ?? "",
          e.department ?? "",
          e.band ?? "",
          `${e.months_finalised}/${report.months.length}`,
          e.employee_average?.toFixed(2) ?? "",
          e.manager_average?.toFixed(2) ?? "",
          e.six_month_result?.toFixed(2) ?? "",
          e.percentile == null ? "" : String(e.percentile),
          e.promotion_eligible ? "Eligible" : "",
        ]),
      },
      {
        title: "By department",
        columns: [{ label: "Department", width: 2 }, { label: "People", align: "right" }, { label: "Average", align: "right" }],
        rows: report.departments.map((d) => [d.department, String(d.employees), d.average?.toFixed(2) ?? ""]),
      },
      {
        title: "Manager calibration",
        columns: [
          { label: "Manager", width: 2 },
          { label: "Reviews", align: "right" },
          { label: "Self average", align: "right" },
          { label: "Manager average", align: "right" },
          { label: "Gap", align: "right" },
        ],
        rows: (report.calibration ?? []).map((c) => [c.name, String(c.reviews), c.employee_average?.toFixed(2) ?? "", c.manager_average?.toFixed(2) ?? "", c.gap?.toFixed(2) ?? ""]),
        empty: "No manager reviews this cycle yet.",
      },
    ],
  };
}
