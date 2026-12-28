export type HolidayViewMode = "table" | "calendar";

export const HOLIDAY_VIEW_COPY = {
  table: "Table",
  calendar: "Calendar",
  viewLabel: "View",
  legend: "What the colours mean",
  legendMandatory: "Holiday",
  legendOptional: "Optional holiday",
  legendToday: "Today",
  summary: (total: number, mandatory: number, optional: number) =>
    `${total} ${total === 1 ? "holiday" : "holidays"} · ${mandatory} mandatory · ${optional} optional`,
  unreadable: (n: number) => `${n} ${n === 1 ? "row has" : "rows have"} a date that could not be read and ${n === 1 ? "is" : "are"} not shown.`,
} as const;

export const HOLIDAY_MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** Monday-first, as on the Who's Out calendar. */
export const HOLIDAY_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const HOLIDAY_MONTH_COPY = {
  prev: "Previous month",
  next: "Next month",
  thisMonth: "This month",
  monthsLabel: "Months",
  monthLabel: (month: string, n: number) => `${month}, ${n} ${n === 1 ? "holiday" : "holidays"}`,
  listTitle: (month: string) => `Holidays in ${month}`,
  empty: "No holidays this month.",
  mandatory: "Mandatory",
  optional: "Optional",
  undated: "Other dates",
} as const;

/** The two holiday pages: everyone's calendar, and where HR stores it. */
export const HOLIDAY_PAGE_COPY = {
  title: "Holidays",
  description: "Company holidays, and the optional ones you can choose from.",
  setupNoAccess: "Holiday setup is open to HR and admins only. The Holidays page shows the calendar.",
  setupTitle: "Holiday setup",
  setupDescription: "Upload one file per year. Everyone sees it on Holidays, in leave and in time logs.",
  workspace: "Holiday calendar",
  year: "Year",
  next: "Next",
  showNext: "Show in calendar",
  loading: "Loading holidays",
  import: "Import file",
  importing: "Importing…",
  export: "Export",
  exporting: "Exporting…",
  file: (name: string) => `File: ${name}`,
  importHint: "CSV or Excel with the columns Date, Day, Holiday and Optional. A new file replaces the one of this year.",
  empty: (year: string) => `No holiday calendar for ${year}`,
  emptyHint: "Choose another year, or ask HR when it will be added.",
  setupEmptyHint: "Import a CSV or Excel file with the columns Date, Day, Holiday and Optional.",
  none: (year: string) => `No holidays listed for ${year}`,
  noneHint: "Choose another year.",
  failed: "Couldn't load the holidays",
  failedHint: "Check your connection and try again.",
  retry: "Try again",
  columns: { date: "Date", day: "Day", holiday: "Holiday", type: "Type" },
  downloaded: (year: string) => `Holiday calendar for ${year} downloaded.`,
  exportFailed: "Could not export the holiday calendar.",
  exportEmpty: "No holidays available to export for the selected year.",
  uploadFailed: "Could not upload the holiday calendar.",
  noColumns: "No columns were found in the uploaded file.",
  noRows: "No holiday rows were found. Use columns Date, Day, Holiday, and Optional.",
  badYear: "Select a valid year before uploading.",
} as const;
