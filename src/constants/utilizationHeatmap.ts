import type { UtilizationLevel } from "@/types/utilization";

export const UTILIZATION_QUERY_KEY = ["reports", "utilization-weekly"] as const;
export const UTILIZATION_WEEK_OPTIONS = [4, 8, 12] as const;
export const UTILIZATION_DEFAULT_WEEKS = 8;
/** How many weeks before the current one the view starts at, so a bit of recent history is visible. */
export const UTILIZATION_WEEKS_BEFORE_NOW = 2;

export type UtilizationMetric = "planned" | "actual";

export const UTILIZATION_COPY = {
  title: "Utilization heatmap",
  description: "Who is over- or under-used, week by week. Planned comes from allocations, actual from logged hours.",
  planned: "Planned",
  actual: "Actual",
  allDepartments: "All departments",
  searchPlaceholder: "Search people",
  thisWeek: "This week",
  earlier: "Earlier",
  later: "Later",
  weeksLabel: (n: number) => `${n} weeks`,
  person: "Person",
  average: "Average",
  teamRow: (n: number) => `${n} ${n === 1 ? "person" : "people"}`,
  noData: "Nobody to show",
  retry: "Try again",
  onLeaveAllWeek: "on leave",
  detailPlanned: "Planned",
  detailActual: "Logged",
  detailLeave: "Approved leave",
  detailHours: (h: number) => `${h} h`,
  detailDays: (d: number) => `${d} ${d === 1 ? "day" : "days"}`,
  focusWeek: (label: string) => `Week of ${label}`,
  department: "Department",
  range: "Range",
  measure: "Measure",
  grid: "Utilization by person and week",
  figuresFor: (week: string) => `Planned time in the week of ${week}`,
  above: (percent: number) => `Above ${percent}%`,
  between: (from: number, to: number) => `${from} to ${to}%`,
  below: (percent: number) => `Below ${percent}%`,
  noDataHint: "Try another department or name.",
  clearFilters: "Clear filters",
} as const;

/** One look and one word per band, used by the figures, the cells and the details. Blue and amber stay apart for people who can't tell red from green, and every cell also shows its percentage. */
export const UTILIZATION_LEVEL_STYLE: Record<UtilizationLevel, { cell: string; label: string }> = {
  over: { cell: "bg-wt-warning-line text-wt-text", label: "Over-allocated" },
  full: { cell: "bg-chart-1/35 text-wt-text", label: "Fully used" },
  partial: { cell: "bg-chart-1/15 text-wt-text", label: "Partly used" },
  bench: { cell: "bg-wt-surface-3 text-wt-text", label: "Under-used" },
  none: { cell: "bg-transparent text-wt-text-muted", label: "On leave" },
};

export const UTILIZATION_BANDS = ["over", "full", "partial", "bench"] as const;
