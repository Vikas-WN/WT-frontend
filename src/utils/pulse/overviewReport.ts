import { EMPLOYEE_STAGE_LABEL, FOLLOW_UP_STAGES } from "@/constants/pulseFollowUp";
import type { InsightsCycleReport, PulseFollowUp } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";
import { monthFinal } from "@/utils/pulse/insightsReading";
import type { PulseReport } from "@/utils/pulse/pulseExport";

/** The overview as a PDF or Excel report: the month's progress, who is waited on, and the cycle so far. */
export function overviewReport(month: string, data: PulseFollowUp | null | undefined, report: InsightsCycleReport | undefined): PulseReport {
  return {
  title: "Pulse overview",
  subtitle: `${formatMonthLabel(month)}${report ? ` · cycle ${report.cycle_label}` : ""}`,
  fileName: `pulse-overview-${month}`,
  sections: [
    {
      title: "Month progress",
      summary: data
        ? [
            ["Expected", String(data.expected)],
            ["Submitted", `${data.expected ? Math.round((data.submitted / data.expected) * 100) : 0}%`],
            ["Approved", `${data.expected ? Math.round((data.approved / data.expected) * 100) : 0}%`],
          ]
        : [],
      columns: [{ label: "Stage", width: 2 }, { label: "People", align: "right" }],
      rows: data ? FOLLOW_UP_STAGES.map((s) => [s.label, String(data.counts[s.key] ?? 0)]) : [],
    },
    {
      title: "Waiting on employees",
      columns: [{ label: "Employee", width: 2 }, { label: "Employee ID" }, { label: "Stage" }],
      rows: (data?.employees ?? []).map((e) => [e.name, e.emp_id ?? "", EMPLOYEE_STAGE_LABEL[e.stage]]),
      empty: "Everyone has submitted.",
    },
    {
      title: "Waiting on managers",
      columns: [{ label: "Manager", width: 2 }, { label: "Reviews waiting", align: "right" }, { label: "Oldest (days)", align: "right" }],
      rows: (data?.managers ?? []).map((m) => [m.name, String(m.pending), String(m.oldest_days)]),
      empty: "No reviews are waiting on managers.",
    },
    {
      title: "Six-month results",
      summary: report
        ? [
            ["Average", report.stats.mean?.toFixed(2) ?? "—"],
            ["With a result", `${report.employees_with_result} of ${report.employees_total}`],
            ["Promotion-eligible", String(report.promotion_eligible_count)],
          ]
        : [],
      columns: [
        { label: "#", width: 0.4, align: "right" },
        { label: "Employee", width: 2 },
        { label: "Department", width: 1.4 },
        { label: "Self", align: "right" },
        { label: "Manager", align: "right" },
        { label: `${formatMonthLabel(month)} final`, align: "right" },
        { label: "Cycle average", align: "right" },
        { label: "Percentile", align: "right" },
      ],
      rows: (report?.employees ?? []).map((e, i) => [
        e.six_month_result == null ? "" : String(i + 1),
        e.name,
        e.department ?? "",
        e.employee_average?.toFixed(2) ?? "",
        e.manager_average?.toFixed(2) ?? "",
        monthFinal(e.month_finals, month)?.toFixed(2) ?? "",
        e.six_month_result?.toFixed(2) ?? "",
        e.percentile == null ? "" : String(e.percentile),
      ]),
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
      rows: (report?.calibration ?? []).map((c) => [
        c.name,
        String(c.reviews),
        c.employee_average?.toFixed(2) ?? "",
        c.manager_average?.toFixed(2) ?? "",
        c.gap?.toFixed(2) ?? "",
      ]),
      empty: "No manager reviews this cycle yet.",
    },
  ],
};
}
