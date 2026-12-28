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
  title: "Edit last working day",
  description: (name: string, current: string) => `${name} · currently ${current}`,
  fieldLabel: "Last working day",
  save: "Save",
  saving: "Saving…",
  statusHint:
    "A date today or later puts an inactive employee back on serving notice. A past date ends the notice period and marks the employee inactive. Saturdays and Sundays are saved as the Friday before.",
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

export const OFFBOARDING_COPY = {
  lastDay: "Last day",
  title: "Offboarding",
  description: "Who is leaving, when, and whether their exit survey is in.",
  open: "Offboard someone",
  formTitle: "Offboard someone",
  formHint: "Active employees go on serving notice and get the exit survey.",
  submit: "Offboard",
  submitting: "Offboarding…",
  cancel: "Cancel",
  success: "Employee offboarded successfully.",
  failed: "Failed to submit offboarding.",
  noCandidates: "No eligible employees",
  details: "Why are they leaving?",
  detailsHint: "The details HR needs to understand this exit",
  skill: "Critical skills",
  skillHint: "Skills the company loses with this exit",
  regretted: "We regret losing this person",
  intern: "Interns leave on a last working day only. There is no resignation date or notice period.",
  consultant: "Consultants leave as a contractual exit, which does not count towards attrition.",
  dateOrder: "Resignation date must be on or before last working day.",
  invited: "This person has not joined yet. They become inactive straight away and get no exit survey.",
  attrition: "Attrition",
  attritionHint: "April to March. Contractual exits are not counted.",
  year: "Financial year",
  overall: "Attrition",
  exits: "Exits",
  voluntary: "Voluntary",
  involuntary: "Involuntary",
  share: "Share of exits",
  listTitle: "People leaving",
  search: "Search name",
  searchLabel: "Search the people leaving",
  from: "Last day from",
  to: "Last day to",
  type: "User type",
  allTypes: "All user types",
  empty: "Nobody has been offboarded yet",
  noMatch: "Nobody matches these filters",
  clear: "Clear filters",
  loadFailed: "We couldn't load the list",
  loadFailedHint: "Check your connection and try again.",
  retry: "Try again",
  resend: "Send survey again",
  sending: "Sending…",
  resendFailed: "Failed to resend exit survey.",
  resendManyFailed: "Failed to resend exit surveys.",
  selectAll: "Select everyone on this page who can get the survey again",
  clearSelection: "Clear selection",
  results: "Reminders sent",
  dismiss: "Dismiss",
  view: "View answers",
  submitted: "Submitted",
} as const;

export const OFFBOARDED_COLUMNS = ["Name", "Status", "Exit type", "Resignation", "Last working day", "Notice", "Band", "Regretted", "Exit survey"] as const;
