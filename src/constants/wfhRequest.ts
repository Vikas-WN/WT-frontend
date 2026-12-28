export const WFH_COMMENT_MAX_LENGTH = 200;

export const WFH_COPY = {
  formTitle: "Request work from home",
  editTitle: "Edit request",
  exceptionTitle: "Need more than one day?",
  exceptionLink: "Request an exception",
  weekTitle: "Your week",
  weekEmpty: "Choose a day to see its week.",
  weekHome: "Home",
  weekHalf: "Half day",
  weekHoliday: "Holiday",
  date: "Date",
  dateHint: "One day per request.",
  weeklyLimitHint: "Regular work from home is one day a week. For more days, request an exception. It goes to HR.",
  halfDay: "Half day",
  clientApproval: "I confirm the client has approved this request.",
  clientApprovalHint: "Needed while you are on an active client or staffing project.",
  talentPoolNotice: "You're not on a client project right now, so this request goes straight to HR for approval.",
  managersLabel: "Managers",
  commentsLabel: "Comments",
  commentsPlaceholder: "What should your approver know?",
  submit: "Submit request",
  submitting: "Submitting…",
  saveChanges: "Save changes",
  saving: "Saving…",
  cancelEdit: "Cancel",
  refreshLabel: "Refresh my requests",
} as const;

export const WFH_EXCEPTION_COPY = {
  title: "Request an exception",
  intro:
    "Ask for more than one day a week: a second day in the same week, or several days at once. HR approves it. Your manager can see it but does not decide it.",
  from: "From",
  to: "To",
  reason: "Reason",
  reasonPlaceholder: "Why do you need the extra days?",
  cancel: "Cancel",
  submit: "Send to HR",
  submitting: "Sending…",
  failed: "Failed to submit Custom Work From Home request.",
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
