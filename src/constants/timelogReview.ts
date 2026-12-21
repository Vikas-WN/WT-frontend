/** Copy for approving or rejecting a day or a week of submitted time logs (Team time and Projects). */
export const TIMELOG_REVIEW_COPY = {
  daySelect: "Day to approve",
  weekSelect: "Week to review",
  approveDay: "Approve day",
  approveWeek: "Approve week",
  rejectWeek: "Reject week",
  rejectDay: "Reject day",
  confirm: "Confirm",
  cancel: "Cancel",
  working: "Saving the decision…",
  weekOf: "Week of",
  rejectTitle: { day: "Reject this day?", week: "Reject this week?" },
  rejectDescription: "Every submitted entry goes back to the employee with your remark. They correct it and submit again.",
  rejectPlaceholder: "What needs to change?",
  failed: "The decision could not be saved. Refresh and try again.",
  approveEntry: "Approve",
  rejectEntry: "Reject",
  entryApproved: "Entry approved.",
  entryRejected: "Entry rejected. The employee has your remark.",
  rejectEntryTitle: "Reject this entry?",
  rejectEntryDescription: "It goes back to the employee with your remark. They correct it and submit again.",
  approved: (hours: number, count: number) => `Approved ${hours}h across ${count} ${count === 1 ? "entry" : "entries"}.`,
  rejected: (hours: number, count: number) => `Rejected ${hours}h across ${count} ${count === 1 ? "entry" : "entries"}.`,
  skipped: (count: number) => ` ${count} ${count === 1 ? "entry is" : "entries are"} for another reviewer or changed meanwhile.`,
} as const;

/** Query keys whose data changes when time logs are decided. */
export const TIMELOG_REVIEW_INVALIDATE = /^(team-time-|project-timelogs-|timelog)/;
