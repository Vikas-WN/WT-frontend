import type { LastWorkingDayEditIssue } from "@/utils/offboardLastWorkingDay";

/** Root query key of every Offboarding page query (list, candidates, attrition metrics). */
export const OFFBOARDING_QUERY_KEY = ["offboarding"] as const;

/** Directory list + employee profile caches that show an offboarded employee's status. */
export const OFFBOARDING_DEPENDENT_QUERY_KEYS = [
  ["employee-directory", "onboard"],
  ["employee-profile"],
  ["exit-survey", "follow-up"],
] as const;

export const EDIT_LAST_WORKING_DAY_COPY = {
  action: "Edit",
  actionAriaLabel: (name: string) => `Edit last working day for ${name}`,
  title: "Edit Last Working Day",
  description: (name: string, current: string) => `${name} · currently ${current}`,
  fieldLabel: "Last Working Day",
  save: "Save",
  saving: "Saving…",
  statusHint:
    "A date today or later puts an Inactive employee back on Serving Notice. A past date ends a Serving Notice period and marks the employee Inactive. Saturdays and Sundays are saved as the Friday before.",
  success: (name: string, date: string) => `Last working day for ${name} updated to ${date}.`,
  errorFallback: "Couldn't update the last working day. Please try again.",
} as const;

export const LAST_WORKING_DAY_EDIT_ISSUE_COPY: Record<LastWorkingDayEditIssue, string | null> = {
  required: "Enter the last working day.",
  invalid: "Enter a valid date as dd/mm/yyyy.",
  beforeResignation: "Last working day can't be before the resignation date.",
  // Not an error worth shouting about — Save just stays disabled.
  unchanged: null,
};
