import { REASON_COPY, REQUEST_REASON_MAX_LENGTH } from "@/constants/requestReason";
import type { LeaveRequestFormState } from "@/types/leaveRequestForm";
import { normalizeUserRequestType } from "@/utils/actionToast";
import { compareApiDates, normalizeToApiDate, parseApiDate } from "@/utils/apiDate";
import { LEAVE_ATTACHMENT_COPY } from "@/utils/leaveAttachmentRules";

const RANGE_PROBLEM = "Valid date range (Start Date cannot be after End Date)";
const HALF_DAY_PROBLEM = "Valid Half-day date (From and To Date must be the same)";
const COMMENTS_TOO_LONG = REASON_COPY.validation(REQUEST_REASON_MAX_LENGTH);

/** The field to go to for each problem. */
const FIELD_ID: Record<string, string> = {
  "From Date": "leave-from-date",
  "To Date": "leave-to-date",
  "Valid From Date": "leave-from-date",
  "Valid To Date": "leave-to-date",
  [RANGE_PROBLEM]: "leave-from-date",
  Comments: "leave-comments",
  [COMMENTS_TOO_LONG]: "leave-comments",
  [HALF_DAY_PROBLEM]: "leave-from-date",
  "Client approval confirmation": "client-approval",
  [LEAVE_ATTACHMENT_COPY.missing]: "leave-client-approval-email",
  "At least one Primary Manager": "leave-primary-managers",
  "At least one Secondary Manager": "leave-secondary-managers",
};

type LeaveChecks = {
  requiresClientApproval: boolean;
  attachmentRequired: boolean;
  hasAttachment: boolean;
  primaryManagers: readonly string[];
  secondaryManagers: readonly string[];
};

/** The dates as they are sent, and everything that still has to be filled in, in the order of the form. */
export function checkLeaveRequest(form: LeaveRequestFormState, checks: LeaveChecks) {
  const missing: string[] = [];
  const type = normalizeUserRequestType(form.request_type);
  const isLeaveOrOptional = type === "LEAVE" || type === "OPTIONAL";

  const fromDate = normalizeToApiDate(form.request_from_date.trim());
  // A half day is always one date: the end comes from the start, so a stale form value can never make it longer.
  const toDate = form.is_half_day ? fromDate : normalizeToApiDate(form.request_to_date.trim());
  if (!fromDate || !toDate) missing.push("From Date", "To Date");
  else if (!parseApiDate(fromDate) || !parseApiDate(toDate)) missing.push("Valid From Date", "Valid To Date");
  else if (compareApiDates(toDate, fromDate) < 0) missing.push(RANGE_PROBLEM);

  const comments = form.comments.trim();
  if (!comments) missing.push("Comments");
  else if (comments.length > REQUEST_REASON_MAX_LENGTH) missing.push(COMMENTS_TOO_LONG);

  if (form.is_half_day && fromDate !== toDate) missing.push(HALF_DAY_PROBLEM);

  const needsClientApproval = checks.requiresClientApproval && isLeaveOrOptional;
  if (needsClientApproval && !form.client_approval) missing.push("Client approval confirmation");
  if (checks.attachmentRequired && !checks.hasAttachment) missing.push(LEAVE_ATTACHMENT_COPY.missing);

  if (isLeaveOrOptional || type === "COMP_OFF") {
    if (!checks.primaryManagers.length) missing.push("At least one Primary Manager");
    if (!checks.secondaryManagers.length) missing.push("At least one Secondary Manager");
  }

  return { missing, firstFieldId: missing.length ? FIELD_ID[missing[0]] : undefined, fromDate, toDate, comments, type, isLeaveOrOptional, needsClientApproval };
}
