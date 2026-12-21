import type { TeamCalendarCellKind } from "@/utils/timelog/teamCalendar";

export const TEAM_CALENDAR_COPY = {
  searchPlaceholder: "Search people",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  viewLabel: "Calendar range",
  weekView: "Week",
  monthView: "Month",
  pendingLegend: "Pending review",
  periodTimelogs: "time logs for this period",
  review: "Review",
  reviewAria: "Approve or reject the pending time logs of",
  person: "Person",
  total: "Hours",
  loading: "Loading the team calendar…",
  empty: "No one matches.",
  holidaysHeading: { week: "Holidays this week", month: "Holidays this month" },
  noHolidays: { week: "No holidays this week.", month: "No holidays this month." },
  optionalSuffix: "optional",
  exportReport: "Export report",
  hint: "To approve or reject a whole week, select Review (or the person's name) and use Approve week or Reject week; to decide one day, select that day. Select a day for details, or a name for the whole week or month. Totals include approved hours only; pending hours are shown in amber until reviewed. WFH days still require time logs. Leave and work from home are approved requests.",
} as const;

/** Pending (submitted, not yet reviewed) hours. Not a cell kind: it overlays whatever the day would show. */
export const TEAM_CALENDAR_PENDING_CLASS = "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200";

/** How each kind of day looks and what the legend calls it. Order is the legend's order. */
export const TEAM_CALENDAR_KINDS: ReadonlyArray<{
  kind: TeamCalendarCellKind;
  label: string;
  symbol: string;
  className: string;
}> = [
  { kind: "hours", label: "Approved hours", symbol: "8", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  { kind: "leave", label: "On leave", symbol: "L", className: "bg-sky-500/20 text-sky-700 dark:text-sky-300" },
  { kind: "half-leave", label: "Half-day leave", symbol: "½L", className: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  { kind: "wfh", label: "Work from home", symbol: "WFH", className: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
  { kind: "holiday", label: "Holiday", symbol: "H", className: "bg-amber-500/20 text-amber-800 dark:text-amber-300" },
  { kind: "missing", label: "No approved hours", symbol: "·", className: "bg-rose-500/10 text-rose-600 dark:text-rose-300" },
  { kind: "weekend", label: "Weekend", symbol: "", className: "bg-wt-surface-2 text-wt-text-faint" },
  { kind: "future", label: "Upcoming", symbol: "", className: "text-wt-text-faint" },
];
