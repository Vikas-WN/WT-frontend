import { DAY_KIND } from "@/constants/dayKinds";
import type { TeamCalendarCellKind } from "@/utils/timelog/teamCalendar";

export const HR_TIME_PEOPLE_QUERY_KEY = ["hr-time-people"] as const;

export const TEAM_CALENDAR_COPY = {
  title: "Team time",
  description: "See who has hours missing or waiting, and approve or reject them.",
  opening: "Opening time logs…",
  views: "Team time views",
  calendarView: "Calendar",
  projectsView: "Projects",
  summaryView: "Summary",
  searchPlaceholder: "Search people",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  viewLabel: "Calendar range",
  weekView: "Week",
  monthView: "Month",
  pendingLegend: "Waiting for review",
  periodTimelogs: "time logs for this period",
  review: "Review",
  reviewAria: "Approve or reject the pending time logs of",
  person: "Person",
  total: "Hours",
  loading: "Loading the team calendar…",
  empty: "No one matches your search",
  holidaysHeading: { week: "Holidays this week", month: "Holidays this month" },
  noHolidays: { week: "No holidays this week.", month: "No holidays this month." },
  optionalSuffix: "optional",
  exportReport: "Export",
  hint: "Select a day or a name to see the entries and approve or reject them. Totals count approved hours only.",
  legendLabel: "What the colours mean",
  today: { week: "This week", month: "This month" },
  count: (n: number) => `${n} ${n === 1 ? "person" : "people"}`,
  approvedHours: (hours: string) => `${hours}h approved`,
  waitingHours: (hours: string) => `${hours}h waiting`,
  noneApproved: "Nothing approved",
  failedDescription: "Nothing was changed. Check your connection and try again.",
  retry: "Try again",
  clearSearch: "Clear search",
  emptyDescription: "Try another name, email or employee ID.",
  noPeopleTitle: "No one to show",
  noPeopleDescription: "People appear here once they are on one of your projects.",
} as const;

/** Pending (submitted, not yet reviewed) hours. Not a cell kind: it overlays whatever the day would show. */
export const TEAM_CALENDAR_PENDING_CLASS = "bg-wt-warning-soft text-wt-warning";

/** How each kind of day looks and what the legend calls it. Order is the legend's order. */
export const TEAM_CALENDAR_KINDS: ReadonlyArray<{
  kind: TeamCalendarCellKind;
  label: string;
  symbol: string;
  className: string;
}> = [
  { kind: "hours", label: "Approved hours", symbol: "8h", className: "bg-wt-success-soft text-wt-success" },
  { kind: "leave", label: "On leave", symbol: "Leave", className: DAY_KIND.leave.chip },
  { kind: "half-leave", label: "Half-day leave", symbol: "½ leave", className: DAY_KIND.leave.chip },
  { kind: "wfh", label: "Work from home", symbol: "WFH", className: DAY_KIND.wfh.chip },
  { kind: "holiday", label: "Holiday", symbol: "Holiday", className: DAY_KIND.holiday.chip },
  { kind: "missing", label: "No approved hours", symbol: "0h", className: "bg-wt-danger-soft text-wt-danger" },
  { kind: "weekend", label: "Weekend", symbol: "", className: "bg-wt-surface-2 text-wt-text-muted" },
  { kind: "future", label: "Upcoming", symbol: "", className: "text-wt-text-muted" },
];

/** One person's entries, in the panel beside the calendar. */
export const TEAM_DETAILS_COPY = {
  approved: (hours: number) => `${hours}h approved`,
  entries: (n: number) => `${n} ${n === 1 ? "entry" : "entries"}`,
  loading: "Loading time logs…",
  failed: "These time logs could not be loaded",
  retry: "Try again",
  emptyDay: "No time was logged on this day.",
  emptyRange: "No time was logged in this period.",
  noDescription: "No description.",
  feedback: "Remark",
  earlierFeedback: "Remark before it was corrected",
  reviewedBy: (who: string, when: string) => `Reviewed by ${who}${when ? ` · ${when}` : ""}`,
  manager: (who: string) => `Manager: ${who}`,
} as const;
