/** An entry as it was approved, kept while its correction waits for HR or an Admin. */
export type ApprovedTimelogVersion = {
  project_code: string;
  project_name: string | null;
  /** dd/mm/yyyy */
  log_date: string;
  hours: number;
  start_time: string | null;
  end_time: string | null;
  task_category: string;
  sub_category: string | null;
  description: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
};

export type DayTimelogEntry = {
  id: number;
  employee_email: string;
  project_code: string;
  project_name?: string | null;
  project_manager?: string | null;
  primary_manager_emails?: string[] | null;
  primaryManagerEmails?: string[] | null;
  log_date: string;
  hours: number;
  /** "HH:MM" — null on entries logged (in hours only) before start/end times were recorded. */
  start_time?: string | null;
  end_time?: string | null;
  task_category: string;
  sub_category: string | null;
  description: string | null;
  status: string;
  manager_comment: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  /** Set while a correction of an approved entry is not approved yet. */
  approved_version?: ApprovedTimelogVersion | null;
  created_at: string;
  updated_at: string;
};

export type DayTimelogEntryForm = {
  project_code: string;
  project_name: string;
  project_manager: string;
  task_category: string;
  sub_category: string;
  description: string;
  /** "HH:MM"; the entry's hours are worked out from these. */
  start_time: string;
  end_time: string;
};

export type DayEntriesMap = Record<string, DayTimelogEntry[]>;

export type CalendarDayInfo = {
  date: Date;
  dateKey: string;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
  /** Hours from submitted and approved entries. */
  totalHours: number;
  /** Approved entries and their hours (part of the totals above). */
  approvedHours: number;
  approvedCount: number;
  /** Submitted entries still waiting for a manager, and their hours (part of the totals above). */
  pendingHours: number;
  pendingCount: number;
  /** Count of submitted and approved entries. */
  entryCount: number;
  /** Set when this day is on approved leave. */
  leave?: { label: string } | null;
  /** Company holiday on this day (from the holiday calendar). */
  holiday?: { name: string; optional: boolean } | null;
  wfh?: boolean;
  rejectedCount: number;
  /** Count of draft entries, surfaced separately so they are not shown as logged entries. */
  draftCount: number;
  /** Hours still in drafts (not part of the totals above). */
  draftHours: number;
  /** Hours usually logged that day: 8, 4 on half-day leave, 0 on a day off. */
  usualHours: number;
};

export type CalendarMonth = {
  year: number;
  month: number;
  days: CalendarDayInfo[];
};
