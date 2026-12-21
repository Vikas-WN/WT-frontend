export const WFH_COMMENT_MAX_LENGTH = 200;

export const WFH_COPY = {
  applyTab: "Apply for WFH",
  historyTab: "History",
  applyHeading: "Apply for WFH",
  exceptionLink: "Need more than one day? Request an exception",
  fromDate: "From date",
  toDate: "To date",
  toDateHint: "Same as the From date: regular WFH is one day.",
  weeklyLimitHint: "Regular WFH is limited to one day a week. For more days, request an exception (it goes to HR).",
  recipientsHeading: "Who needs to know",
  fullDay: "Full day",
  halfDayShort: "Half day",
  halfDay: "Half-day (single day only)",
  clientApproval: "I confirm client approval for this request (required on active client/staffing projects).",
  talentPoolNotice: "You're not on a client project right now, so this request goes straight to HR for approval.",
  managersLabel: "Managers",
  commentsLabel: "Comments",
  submit: "Submit request",
  submitting: "Submitting…",
  saveChanges: "Save changes",
  saving: "Saving…",
  cancelEdit: "Cancel",
  refreshLabel: "Refresh my requests",
} as const;

export const WFH_EXCEPTION_COPY = {
  intro:
    "Use this form to request more than the standard 1 WFH day per week — a second day in the same week, or several days in one request. It goes to HR for approval; your manager can see it but does not approve or reject it.",
} as const;

export const WFH_ERRORS = {
  invalidFromDate: "Please provide a valid From date (dd/mm/yyyy).",
  commentsRequired: "Comments are required.",
  commentsTooLong: `Comments must be ${WFH_COMMENT_MAX_LENGTH} characters or less.`,
  clientApprovalRequired: "Client approval is required for client users.",
  managerRequired: "Select at least one manager to notify.",
  onlyPendingEditable: "Only pending requests can be edited.",
  missingRequestId: "Could not resolve request id for editing.",
} as const;

export const WFH_REVOKE_CONFIRM = {
  title: "Delete this WFH request?",
  description: "The request will be withdrawn and your manager notified. This can't be undone.",
  confirmLabel: "Delete request",
} as const;

export const WFH_PAGE_COPY = {
  title: "Work from home",
  description: "Apply for work from home or request an exception. Log and submit your hours on WFH days as usual.",
  allocationsQueryKey: ["wfh", "my-allocations"],
  exceptionSubmitted: "Your work-from-home exception went to HR for approval.",
  exceptionSplash: "Request submitted",
  processing: "Processing request…",
} as const;
