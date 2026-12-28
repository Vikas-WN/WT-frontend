import { formatDuration } from "@/utils/timelog/entryTimes";

/** The figures at the top of Home, and the cards that show time: my week, where it went, what is next. */

/** "0h", not "0m", when there is nothing yet. */
export const hoursFigure = (hours: number) => (hours > 0 ? formatDuration(hours) : "0h");

export const HOME_FIGURES_COPY = {
  label: "Your key figures",
  unknown: "—",
  week: "Logged this week",
  weekOf: (hours: number) => `of ${formatDuration(hours)}`,
  weekOff: "No time expected",
  leave: "Leave available",
  leaveHint: "days",
  leaveUsed: (total: string, used: string) => `of ${total} days, ${used} used`,
  leaveUnset: "Balance not recorded yet",
  holiday: "Next holiday",
  noHoliday: "None planned",
  today: "Today",
  tomorrow: "Tomorrow",
  inDays: (n: number) => `In ${n} days`,
  projects: "My projects",
  allocated: (percent: number) => `${percent}% allocated`,
  noProject: "None right now",
  moreProjects: (first: string, n: number) => (n > 0 ? `${first} and ${n} more` : first),
  approvals: "Waiting for you",
  approvalsHint: (n: number) => (n === 1 ? "request to decide" : "requests to decide"),
  out: "Out today",
  outHint: "on leave or at home",
} as const;

export const HOME_WEEK_COPY = {
  title: "My week",
  which: "Week",
  thisWeek: "This week",
  lastWeek: "Last week",
  of: (hours: number) => `of ${formatDuration(hours)} submitted`,
  submittedOnly: "submitted",
  submitted: "Submitted",
  draft: "Draft",
  legend: "What the colours mean",
  days: "Hours per day",
  open: (day: string, hours: number, note: string) => `${day}: ${hours ? formatDuration(hours) : "nothing"} logged${note ? `, ${note}` : ""}. Open this day`,
  later: (day: string, note: string) => `${day}${note ? `: ${note}` : ""}`,
} as const;

/** This week and the four before it. */
export const HOME_TIME_SPENT_WEEKS = 5;
export const HOME_TIME_SPENT_MAX_ROWS = 5;
export const HOME_TIME_SPENT_COPY = {
  title: "Where my time went",
  cta: "Time logs",
  empty: "No submitted time in the last five weeks.",
  other: "Other projects",
  weeks: "Submitted hours per week",
  week: (start: string, hours: number) => `Week of ${start}: ${hoursFigure(hours)}`,
  total: (hours: number, since: string) => `${formatDuration(hours)} since ${since}`,
} as const;

export const HOME_COMING_UP_DAYS = 14;
export const HOME_COMING_UP_MAX_ROWS = 6;
export const HOME_COMING_UP_COPY = {
  title: "Coming up",
  empty: "Nothing planned for the next two weeks.",
  today: "Today",
  tomorrow: "Tomorrow",
  holiday: "Office closed",
  optionalHoliday: "Optional holiday",
  waiting: "waiting for approval",
  more: (n: number) => `${n} more in the next two weeks`,
} as const;

/** How many days "Who's out" looks ahead: today and the next four working days. */
export const HOME_WHOS_OUT_DAYS = 5;
