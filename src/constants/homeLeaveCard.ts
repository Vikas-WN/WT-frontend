export const HOME_LEAVE_CARD = {
  title: "My leave",
  cta: "Details",
  days: (amount: number) => (Math.abs(amount) === 1 ? "day" : "days"),
  year: (year: number) => `January to December ${year}`,
  ring: (left: string, used: string, total: string) => `${left} days available, ${used} of ${total} used`,
  unknown: "–",
  available: "Available",
  used: "Used",
  usedHint: "Approved leave up to the end of this month",
  pending: "Pending",
  pendingHint: "Waiting for approval, not taken off your balance yet",
  table: "Leave by type",
  type: "Type",
  total: "Total",
  totalHint: "Earned this year, 1.5 days a month, plus what was carried over",
  types: { primary: "Primary", secondary: "Secondary" },
  compOff: "Comp-off",
  all: "All paid leave",
  earned: (earned: string, carried: string) => `Total is ${earned} earned so far this year and ${carried} carried over.`,
  explore: "See the year month by month",
  unset: "Your balance hasn't been recorded in WebTrak yet. HR can add it.",
  unsetAction: "Set leave balances",
  none: "Paid leave isn't part of your contract type.",
  requestsHeading: "My leave requests",
  requestsEmpty: "No upcoming leave planned.",
  requestsEmptyCta: "Plan one",
  requestsError: "Could not load your requests.",
} as const;

/** How many requests the card lists, and how far around today it looks for them. */
export const HOME_LEAVE_MAX_ROWS = 3;
export const HOME_LEAVE_MONTHS_BACK = 1;
export const HOME_LEAVE_MONTHS_FORWARD = 12;

/** Request types that spend or ask for leave (work-from-home and comp-off credits are not leave). */
export const HOME_LEAVE_REQUEST_TYPES: readonly string[] = ["LEAVE", "OPTIONAL", "OPTIONAL_LEAVE", "COMP_OFF"];

/** Statuses worth showing on the card: waiting for a decision, or approved and coming up. */
export const HOME_LEAVE_OPEN_STATUSES: readonly string[] = ["PENDING", "SUBMITTED", "APPROVED"];

/** Colours shared by the ring and its labels, so they always agree. */
export const LEAVE_COLORS = {
  used: { dot: "bg-series-1", ring: "stroke-series-1" },
  waiting: { dot: "bg-series-3", ring: "stroke-series-3" },
  left: { dot: "bg-wt-border-md", ring: "stroke-wt-border-md" },
} as const;

/** The leave charts in Analytics. */
export const LEAVE_ANALYTICS_COPY = {
  figures: (year: number) => `Your leave in ${year}`,
  left: "Available",
  leftOf: (days: string) => `of ${days} days this year`,
  used: "Used",
  usedHint: "approved, this year",
  booked: "Booked for later",
  bookedHint: "later this year",
  waiting: "Pending",
  waitingHint: "waiting for approval",
  compOff: "Comp-off",
  byMonth: (year: number) => `Leave by month in ${year}`,
  breakdown: "How you use it",
  list: "Days off",
  empty: (year: number) => `No leave requested in ${year} so far.`,
  plan: "Request leave",
  outside: (days: string) => `${days} of the used days have no request in WebTrak, so the charts below don't show them.`,
  value: (days: string, share: number) => `${days} · ${share}%`,
  daysColumn: "Days",
  datesColumn: "Dates",
} as const;
/** Balance leave only: comp-off is counted on its own. */
export const LEAVE_BALANCE_TYPES: readonly string[] = ["LEAVE", "OPTIONAL"];
export const LEAVE_STATES = [
  { id: "USED", label: "Used" },
  { id: "BOOKED", label: "Booked for later" },
  { id: "WAITING", label: "Pending" },
] as const;
export const LEAVE_SPLITS = ["weekday", "type", "state"] as const;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
