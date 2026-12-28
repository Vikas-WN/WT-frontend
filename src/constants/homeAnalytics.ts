import { hoursFigure } from "@/constants/homeInsights";

export const HOME_VIEWS = [
  { value: "today", label: "Today" },
  { value: "analytics", label: "Analytics" },
] as const;
export type HomeView = (typeof HOME_VIEWS)[number]["value"];

export type AnalyticsScope = "me" | "leave" | "team" | "company";
export const ANALYTICS_SCOPE_LABELS: Record<AnalyticsScope, string> = { me: "My time", leave: "My leave", team: "My team", company: "Company" };

export const ANALYTICS_PERIODS = [
  { value: "4", label: "4 weeks" },
  { value: "8", label: "8 weeks" },
  { value: "12", label: "12 weeks" },
] as const;
export const ANALYTICS_DEFAULT_WEEKS = 8;
/** The company view also shows what is planned for the weeks ahead. */
export const ANALYTICS_WEEKS_AHEAD = 4;
export const ANALYTICS_QUERY_KEYS = { mine: ["analytics", "mine"], team: ["analytics", "team"] } as const;
export const ANALYTICS_STALE_MS = 5 * 60_000;
export const ANALYTICS_PAGE_SIZE = 200;
/** With the page size above: at most 1,000 of someone's own entries. */
export const ANALYTICS_MAX_PAGES = 5;

export const ANALYTICS_SERIES_MAX = 4;
export const RANKED_BARS_ROWS = 6;
export const ANALYTICS_TABLE_ROWS = 8;
export const ANALYTICS_HEAT_ROWS = 12;
export const CHART_TOOLTIP_DELAY_MS = 60;

/** Fixed order: a series keeps its colour whatever is picked. The last one is for everything that is left. */
export const SERIES_CLASS = ["bg-series-1", "bg-series-2", "bg-series-3", "bg-series-4", "bg-series-5"] as const;
/** Light to dark, one colour. */
export const SHADE_CLASS = ["bg-wt-surface-3", "bg-series-1/25", "bg-series-1/50", "bg-series-1/75", "bg-series-1"] as const;
export const TREND_LINE_CLASS = [
  { stroke: "stroke-series-1", fill: "fill-series-1", swatch: "bg-series-1" },
  { stroke: "stroke-series-3", fill: "fill-series-3", swatch: "bg-series-3" },
] as const;

export const TIME_STATUS_LABELS: Record<string, string> = { APPROVED: "Approved", SUBMITTED: "Waiting for approval" };
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export const ANALYTICS_COPY = {
  view: "Home view",
  scope: "Whose figures",
  period: "Period",
  hint: "Select anything in a chart to filter the others.",
  filteredBy: "Filtered by",
  remove: (name: string) => `Remove filter: ${name}`,
  clear: "Clear all",
  figures: "Figures for what is selected",
  unknown: "—",
  hours: "Submitted hours",
  change: (percent: number, weeks: number) => `${percent > 0 ? "+" : percent < 0 ? "−" : ""}${Math.abs(percent)}% on the ${weeks} weeks before`,
  perDay: "Average per day",
  perDayHint: (n: number) => `${n} ${n === 1 ? "day" : "days"} with time`,
  topProject: "Largest project",
  busiest: "Busiest weekday",
  busiestHint: (hours: number) => `${hoursFigure(hours)} on average`,
  share: (hours: number, share: number) => `${hoursFigure(hours)} · ${share}%`,
  people: "People with time",
  peopleOf: (n: number) => `of ${n} on your projects`,
  perPerson: "Average per person",
  perPersonHint: "a week",
  waiting: "Waiting for approval",
  byWeek: "Hours per week",
  breakdown: "Where the hours went",
  breakdownBy: "Split by",
  other: "Other projects",
  when: "When you work",
  whenTeam: "Hours per person and week",
  entries: "Entries",
  entriesNote: (n: number) => `${n}`,
  noMatch: "Nothing matches these filters.",
  empty: "No submitted time in this period.",
  emptyTeam: "No submitted time on your projects in this period.",
  noTeam: "You don't manage a project, so there is no team time to show.",
  cut: "Only your latest 1,000 entries are counted.",
  download: "Download CSV",
  showAll: (n: number) => `Show all ${n}`,
  showFewer: "Show fewer",
  moreRows: (n: number) => `${n} more in the download`,
  less: "Less",
  more: "More",
  hoursColumn: "Hours",
} as const;

export const COMPANY_COPY = {
  planned: "Planned",
  actual: "Logged",
  trend: "Planned and logged time",
  trendNote: "Share of a full week",
  ahead: "Ahead",
  thisWeek: "This week",
  week: (range: string) => `Week of ${range}`,
  plannedHint: "of a full week, on average",
  actualHint: "of a full week, on average",
  aheadFigure: "Planned ahead",
  aheadHint: (weeks: number) => `next ${weeks} weeks`,
  over: "Over-allocated",
  free: "Without planned work",
  peopleHint: (total: number) => `of ${total} ${total === 1 ? "person" : "people"}`,
  load: "How people are planned",
  departments: "Planned time by department",
  heat: "Departments week by week",
  heatPeople: (department: string) => `${department}, person by person`,
  heatHint: "Planned share of a full week",
  people: "People",
  plannedValue: (planned: number, actual: number | null) => `${Math.round(planned)}% planned${actual === null ? "" : ` · ${Math.round(actual)}% logged`}`,
  loadValue: (n: number, share: number) => `${n} · ${share}%`,
  report: "Open the heatmap report",
  empty: "Nobody to show.",
  columns: { person: "Person", department: "Department", planned: "Planned", actual: "Logged", hours: "Hours", load: "Load" },
} as const;

export const DIMENSION_LABELS: Record<string, string> = {
  month: "Month", type: "Type", state: "Status",
  week: "Week", day: "Day", weekday: "Weekday", project: "Project", department: "Department", level: "Load", task: "Task", status: "Status", person: "Person",
};
