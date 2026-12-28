import { DAY_KIND } from "@/constants/dayKinds";

/** Monday-first, matching the grid. */
export const CALENDAR_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const CALENDAR_COPY = {
  legend: "What the colours mean",
  legendHoliday: "Holiday",
  legendOptional: "Optional holiday",
  outCount: (n: number) => `${n} out`,
  peopleOut: (n: number) => (n === 0 ? "Nobody is out" : `${n} ${n === 1 ? "person" : "people"} out`),
  panelPick: "Pick a day to see who is out.",
  optionalTag: "Optional",
  halfDay: "Half day",
  today: "Today",
  viewCalendar: "Calendar",
  viewAgenda: "Agenda",
} as const;

export const WHOS_OUT_COPY = {
  title: "Who's out",
  description: "Approved leave, work from home and holidays.",
  calendar: "Team calendar",
  scope: "Whose time off",
  myTeam: "My team",
  everyone: "Everyone",
  view: "View",
  prev: "Previous month",
  next: "Next month",
  loading: "Loading the calendar",
  failed: "Couldn't load the calendar",
  failedHint: "Check your connection and try again.",
  retry: "Try again",
  noAccess: "This calendar is for people who approve leave",
  noAccessHint: "Your own time off is on the Leave page.",
  openLeave: "Open Leave",
  emptyMonth: (month: string) => `Nobody is out in ${month}`,
  emptyMonthHint: "Approved leave and work from home appear here.",
  outToday: (n: number) => (n === 0 ? "Nobody is out today" : `${n} ${n === 1 ? "person" : "people"} out today`),
  showToday: "Show today",
  showMore: (n: number) => `Show ${n} more ${n === 1 ? "day" : "days"}`,
  summary: (people: number, holidays: number, month: string) =>
    `${people} ${people === 1 ? "person" : "people"} with time off and ${holidays} ${holidays === 1 ? "holiday" : "holidays"} in ${month}`,
} as const;

export interface OutKindStyle {
  label: string;
  /** Heading of the group in the day's details. */
  group: string;
  /** Short count text for a calendar cell, e.g. "5 on leave". */
  summary: (n: number) => string;
  chip: string;
  dot: string;
  order: number;
}

/** How each kind of time off looks: the same looks as in time logs. */
export const OUT_KINDS: Record<string, OutKindStyle> = {
  LEAVE: { label: "Leave", group: "On leave", summary: (n) => `${n} on leave`, ...DAY_KIND.leave, order: 0 },
  WFH: { label: "Work from home", group: "Working from home", summary: (n) => `${n} at home`, ...DAY_KIND.wfh, order: 1 },
  WFH_EXCEPTION: { label: "Extra work from home", group: "Extra work from home", summary: (n) => `${n} extra at home`, chip: "border border-wt-border-md text-wt-text-muted", dot: "border border-wt-text-faint", order: 2 },
};

export const OUT_KIND_FALLBACK: OutKindStyle = {
  label: "Other",
  group: "Other",
  summary: (n) => `${n} other`,
  ...DAY_KIND.wfh,
  order: 9,
};

export const outKind = (type: string): OutKindStyle => OUT_KINDS[type] ?? OUT_KIND_FALLBACK;
