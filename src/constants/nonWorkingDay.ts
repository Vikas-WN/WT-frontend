import type { NonWorkingDay } from "@/utils/timelog/nonWorkingDay";

/** Copy for the "you are off that day — still log time?" check before the Add entry form opens. */
export const NON_WORKING_DAY_COPY = {
  title: {
    holiday: "This day is a company holiday",
    leave: "You are on leave this day",
    weekend: "This day is a weekend",
  } satisfies Record<NonWorkingDay["kind"], string>,
  description: {
    holiday: (date: string, name?: string) => `${date} is ${name ? `${name}, ` : ""}a holiday in the company calendar.`,
    leave: (date: string) => `You have approved leave on ${date}.`,
    weekend: (date: string) => `${date} falls on a weekend.`,
  },
  question: "No time logs are expected. Do you still want to add time logs for this day? Log only work you actually did.",
  confirm: "Yes, add time logs",
  cancel: "No, go back",
} as const;

export const MY_HOLIDAYS_QUERY_KEY = ["holiday-calendar", "mine", "by-date"] as const;

/** Labels on the My time logs calendar. */
export const TIMELOG_CALENDAR_COPY = {
  optionalHoliday: "Optional holiday (a day off only if you take it)",
  optionalPrefix: "Optional:",
  approved: "approved",
  pending: "pending",
  draft: "draft",
  rejected: "rejected",
  wfh: "WFH",
  /** After "WFH" on a day at home with nothing submitted yet. */
  wfhNothing: " · 0h",
  pendingTitle: "submitted, waiting for your manager",
} as const;
