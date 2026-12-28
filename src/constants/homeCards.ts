export const HOME_APPROVALS_QUERY_KEY = ["home", "pending-approvals"] as const;

/** How far around today the pending-approval search looks (days back / forward), and how many rows it asks for per list. */
export const HOME_APPROVALS_WINDOW = { daysBack: 45, daysForward: 60, pageSize: 200, staleMs: 60_000 } as const;
export const HOME_APPROVALS_MAX_ROWS = 5;

export const HOME_APPROVALS_TABS = [
  { id: "all", label: "All" },
  { id: "comp_off", label: "Comp-off" },
  { id: "wfh", label: "WFH" },
  { id: "leave", label: "Leave" },
] as const;
export type HomeApprovalsTab = (typeof HOME_APPROVALS_TABS)[number]["id"];

export const HOME_APPROVALS_COPY = {
  title: "Pending approvals",
  kind: "Kind of request",
  approve: "Approve",
  approveFor: (name: string) => `Approve ${name}'s request`,
  approved: "Approved.",
  approveFailed: "Couldn't approve that request.",
  decline: "Decline…",
  declineFor: (name: string) => `Decline ${name}'s request`,
  declineHint: "Declining needs a reason, so this opens the full review",
  review: "Review",
  reviewFor: (name: string) => `Review ${name}'s request`,
  hrOnlyHint: "Custom work-from-home requests longer than 3 working days are decided by HR.",
  reviewAll: "Review all",
  nothingOfKind: "Nothing of this kind is waiting.",
  moreInQueue: (n: number) => `${n} more ${n === 1 ? "request" : "requests"} in your queue`,
  allCaughtUpHint: "Nothing is waiting for your decision.",
} as const;

export const HOME_ATTENDANCE_COPY = {
  title: "Who's where today",
  cta: "Calendar",
  people: (n: number) => `${n} ${n === 1 ? "person" : "people"}`,
  none: "Nobody",
  andOthers: (n: number) => ` and ${n} ${n === 1 ? "other" : "others"}`,
  open: (label: string, n: number) => `${label}: ${n}. See who`,
} as const;

export const HOME_HANDBOOK_COPY = {
  title: "Employee handbook",
  open: "Open handbook",
  upload: "Upload new version",
  uploadFirst: "Upload handbook",
  uploading: "Uploading…",
  uploaded: "Handbook updated. Everyone now sees this version.",
  uploadFailed: "Couldn't upload the handbook.",
  notPdf: "Choose the handbook as a PDF file.",
  tooBig: "The handbook must be 25MB or less.",
  missing: "The handbook hasn't been uploaded yet.",
  missingAdmin: "Upload the PDF so everyone can open it from here.",
  updated: (date: string) => `Updated ${date}`,
  fallbackName: "Employee Handbook",
} as const;

export const HOME_CARD_COPY = {
  loadFailed: "This didn't load.",
  retry: "Try again",
  /** One toast for the whole page, however many cards failed. */
  someFailed: "Couldn't load part of your dashboard.",
  noneVisible: "Every card is hidden",
  noneVisibleHint: "Bring one back with Customize.",
  noneVisibleHintEditing: "Bring one back with Add widget.",
} as const;

export const HOME_HEADER_COPY = {
  title: "Home",
  nothing: "Nothing is waiting for you.",
  closedTomorrow: (name: string) => `The office is closed tomorrow for ${name}.`,
  approvals: (n: number) => `${n} ${n === 1 ? "approval" : "approvals"}`,
  other: (n: number, alone: boolean) => (alone ? `${n} ${n === 1 ? "thing" : "things"}` : `${n} other ${n === 1 ? "thing" : "things"}`),
  waiting: (parts: string, one: boolean) => `${parts} ${one ? "is" : "are"} waiting for you.`,
  customize: "Customize this page",
  reset: "Reset layout",
  done: "Done",
  applyLeave: "Apply for leave",
  logTime: "Log time",
  addWidget: "Add widget",
  allShown: "All widgets are shown.",
} as const;

export const HOME_WIDGET_FRAME_COPY = {
  earlier: (title: string) => `Move ${title} earlier`,
  later: (title: string) => `Move ${title} later`,
  shrink: (title: string) => `Make ${title} narrower`,
  widen: (title: string) => `Make ${title} wider`,
  hide: (title: string) => `Hide ${title}`,
} as const;

export const HOME_LEARNING_COPY = {
  title: "My learning",
  cta: "All trainings",
  enrolled: "Enrolled",
  inProgress: "In progress",
  completed: "Completed",
  nextDue: "Next due",
  overdue: (n: number) => `${n} mandatory ${n === 1 ? "training is" : "trainings are"} overdue`,
  empty: "You're not enrolled in any training.",
} as const;

export const HOME_PROJECTS_COPY = {
  title: "My projects",
  cta: "Allocations",
  empty: "You're not on a project right now.",
  more: (n: number) => `${n} more`,
} as const;

export const HOME_HOLIDAYS_COPY = {
  title: "Upcoming holidays",
  cta: "Calendar",
  empty: "No holidays coming up.",
  optional: "Optional",
  unnamed: "Holiday",
} as const;

export const HOME_WHOS_OUT_COPY = {
  title: "Who's out",
  days: "Day",
  today: "Today",
  cta: "Calendar",
  empty: "Nobody is on leave or working from home.",
  leave: "On leave",
  halfDay: "Half day",
  wfh: "Working from home",
  more: (n: number) => `${n} more in the calendar`,
} as const;

export const HOME_CELEBRATIONS_COPY = {
  title: "Celebrations",
  cta: "All by month",
  empty: "No birthdays or work anniversaries coming up.",
  dialogTitle: "Birthdays and work anniversaries",
  dialogEmpty: "No birthdays or anniversaries on file yet.",
  thisMonth: "This month",
  birthday: "Birthday",
  birthdayToday: "Birthday today",
  anniversary: (years: number | null) => (years ? `${years} ${years === 1 ? "year" : "years"} at work` : "Work anniversary"),
  anniversaryToday: (years: number | null) => (years ? `${years} ${years === 1 ? "year" : "years"} today` : "Work anniversary today"),
  myBirthday: "Happy birthday! Have a great one.",
  myAnniversary: (years: number | null) => (years ? `Happy ${years}-year work anniversary!` : "Happy work anniversary!"),
  today: "Today",
  tomorrow: "Tomorrow",
  inDays: (n: number) => `In ${n} days`,
  upcoming: "Upcoming",
  react: (emoji: string, name: string, count: number) => `React to ${name} with ${emoji}${count ? `, ${count} so far` : ""}`,
} as const;
export const HOME_REACTION_EMOJIS = ["🎉", "🎂", "❤️", "🥳"] as const;
export const HOME_CELEBRATIONS_MAX_ROWS = 5;

export const HOME_NEWS_COPY = {
  title: "News and events",
  announcements: "Announcements",
  events: "Events",
  announcement: "Announcement",
  event: "Event",
  isNew: "New",
  going: "You're going",
  maybe: "You said maybe",
  notGoing: "You're not going",
  empty: "No news or upcoming events.",
} as const;
export const HOME_NEWS_MAX_ROWS = 6;

/** Server state of the Home cards. Approvals, updates, balance and celebrations have keys of their own. */
export const HOME_QUERY_KEYS = {
  learning: ["home", "learning"],
  allocations: ["home", "allocations"],
  whosOut: ["home", "whos-out"],
  holidays: ["home", "holidays"],
  attendance: ["home", "attendance"],
  timelogs: ["home", "timelogs"],
  handbook: ["home", "handbook"],
} as const;
export const HOME_STALE_MS = 60_000;
export const HOME_LIST_MAX_ROWS = 5;
export const HOME_HOLIDAYS_MAX_ROWS = 3;
