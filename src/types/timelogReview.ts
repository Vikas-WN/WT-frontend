export type TimelogDecision = "APPROVED" | "REJECTED";

/** PUT /timelog/status/week. Dates are dd/mm/yyyy. */
export type TimelogWeekDecisionRequest = {
  employee_email: string;
  /** The Monday the week starts on. */
  week_start: string;
  /** Limit the decision to one project; omit for every project the reviewer may decide. */
  project_code?: string;
  status: TimelogDecision;
  /** Required when rejecting. */
  manager_comment?: string;
};

/** PUT /timelog/status/day. Same as a week, for one date (dd/mm/yyyy). */
export type TimelogDayDecisionRequest = Omit<TimelogWeekDecisionRequest, "week_start"> & { log_date: string };

export type TimelogWeekDecisionResult = {
  updated_count: number;
  hours: number;
  /** Entries left for another reviewer, or changed while the request ran. */
  skipped_count: number;
};
