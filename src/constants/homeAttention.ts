/** "Needs you": the things on Home with a next step, most urgent first. */
export const HOME_ATTENTION_MAX_ROWS = 4;
/** How many of the most recent time entries are read to find missing hours. */
export const HOME_TIMELOG_PAGE_SIZE = 200;

export const HOME_ATTENTION_COPY = {
  title: "Needs you",
  showAll: (n: number) => `Show ${n} more`,
  showLess: "Show fewer",
  missingTitle: (days: number) => `Hours missing for ${days} ${days === 1 ? "day" : "days"}`,
  missingAction: "Log time",
  draftTitle: (days: number) => `Hours not submitted for ${days} ${days === 1 ? "day" : "days"}`,
  draftAction: "Submit",
  rejectedTitle: (days: number) => `Hours sent back for ${days} ${days === 1 ? "day" : "days"}`,
  rejectedAction: "Correct",
  moreDays: (n: number) => ` and ${n} more`,
  trainingTitle: (n: number) => `${n} mandatory ${n === 1 ? "training" : "trainings"}`,
  trainingAction: "Open trainings",
  overworkTitle: (name: string) => `${name} has been working long weeks`,
  overworkDetail: (hours: number, weeks: number) => `More than ${hours} hours in each of the last ${weeks} weeks`,
  overworkAction: "Check in",
  formOverdue: (date: string | null) => (date ? `Form, was due ${date}` : "Form"),
  formDue: (date: string) => `Form, due ${date}`,
  formFrom: (name: string) => `Form from ${name}`,
  formAction: "Fill in",
  eventAction: "Reply",
  overdue: "Overdue",
} as const;
