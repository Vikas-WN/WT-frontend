import type { LeaveAccess } from "@/hooks/leave/useLeaveAccess";
import type { LeaveRequestDetailView } from "@/types/leaveRequestDetail";
import { formatUserRequestTypeLabel } from "@/utils/actionToast";
import { formatApiDate } from "@/utils/apiDate";
import { pickRowField } from "@/utils/compOff";
import {
  canPrimaryManagerApproveOnLeave,
  canPrimaryManagerRejectOnLeave,
  canSecondaryManagerApproveOnLeave,
  canSecondaryManagerRejectOnLeave,
  hasSecondaryLeaveManagers,
  isLeaveRequestClosedForManagerAction,
  requestSecondaryManagerStatus,
} from "@/utils/leaveManagerDisplay";
import { formatLeaveDaysCount } from "@/utils/leaveRequestDisplay";
import { requestRowEmail } from "@/utils/learning/onboardOptions";
import {
  canHrShowTeamRequestActions,
  canManagerActOnCompOffEarn,
  canManagerActOnRequest,
  canManagerRejectRequest,
  hrTeamActionBlockedHint,
  isCompOffEarnRequestType,
  requestFinalStatus,
  requestManagerStatus,
  resolveUserRequestId,
} from "@/utils/userRequest";

type RowContext = {
  access: Pick<LeaveAccess, "userEmail" | "hasHrAccess" | "hasManagerAccess" | "hasDmAccess" | "hasAmAccess">;
  accountManagerEmails: ReadonlySet<string>;
  holidayDates: ReadonlySet<string>;
};

const isClosedForManagers = (row: Record<string, unknown>) =>
  !isCompOffEarnRequestType(row.request_type ?? row.requestType) && isLeaveRequestClosedForManagerAction(row);

/** Where a request stands. One that a manager's answer already settled is not shown as pending while HR's copy catches up. */
export function teamRequestStatus(rowRecord: Record<string, unknown>): string {
  const rawFinalStatus = requestFinalStatus(rowRecord);
  const leaveClosedForManagers = isClosedForManagers(rowRecord);
  return rawFinalStatus === "PENDING" && leaveClosedForManagers
      ? requestManagerStatus(rowRecord) === "APPROVED" ||
        requestSecondaryManagerStatus(rowRecord) === "APPROVED"
        ? "APPROVED"
        : requestManagerStatus(rowRecord) === "REJECTED" ||
            requestSecondaryManagerStatus(rowRecord) === "REJECTED"
          ? "REJECTED"
          : rawFinalStatus
      : rawFinalStatus;
}

export type TeamStatusFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

/** Keeps the chosen status and, unless a column was chosen to sort by, puts what waits for an answer first. `isMarked` rows stay where they were: they were decided a moment ago. */
export function arrangeTeamRequests<T extends Record<string, unknown>>(rows: readonly T[], { status, waitingFirst, isMarked }: { status: TeamStatusFilter; waitingFirst: boolean; isMarked: (requestId: string) => boolean }): T[] {
  const waiting = (row: T) => ["PENDING", "SUBMITTED"].includes(teamRequestStatus(row)) || isMarked(resolveUserRequestId(row));
  const kept = rows.filter((row) => status === "ALL" || (status === "PENDING" ? waiting(row) : teamRequestStatus(row) === status));
  return waitingFirst && status === "ALL" ? [...kept.filter(waiting), ...kept.filter((row) => !waiting(row))] : kept;
}

/** What one request in the team list says, and what this person may still decide on it. The server checks again. */
export function teamLeaveRowView(rowRecord: Record<string, unknown>, { access, accountManagerEmails, holidayDates }: RowContext): LeaveRequestDetailView {
  const { userEmail, hasHrAccess, hasDmAccess } = access;
  const actsAsManager = access.hasManagerAccess || hasDmAccess || access.hasAmAccess;
  const requestId = resolveUserRequestId(rowRecord);
  const leaveClosedForManagers = isClosedForManagers(rowRecord);
  const status = teamRequestStatus(rowRecord);
  const managerStatus = requestManagerStatus(rowRecord);
  // This manager's stage is already decided — hide the
  // actions even if the overall row still reads PENDING
  // (stale list / multi-stage approval race).
  const alreadyDecidedByMe =
    managerStatus === "APPROVED" || managerStatus === "REJECTED";
  const managerReason = String(
    pickRowField(
      rowRecord,
      "manager_reason",
      "managerReason"
    ) ?? ""
  ).trim();
  const rowRequestType = rowRecord.request_type ?? rowRecord.requestType;
  const isEarnRequest = isCompOffEarnRequestType(rowRequestType);
  const hrCanActOnRow =
    status === "PENDING" &&
    !isEarnRequest &&
    canHrShowTeamRequestActions(rowRecord, {
      hasHrAccess,
      actorEmail: userEmail,
    });
  // Assigned primary/secondary managers can act even without ROLE_MANAGER.
  const assignedPrimaryApprove = canPrimaryManagerApproveOnLeave(
    rowRecord,
    userEmail
  );
  const assignedPrimaryReject = canPrimaryManagerRejectOnLeave(
    rowRecord,
    userEmail
  );
  const assignedSecondaryApprove = canSecondaryManagerApproveOnLeave(
    rowRecord,
    userEmail
  );
  const assignedSecondaryReject = canSecondaryManagerRejectOnLeave(
    rowRecord,
    userEmail
  );
  const earnManagerAct =
    !hrCanActOnRow &&
    canManagerActOnCompOffEarn(rowRecord, {
      hasManagerAccess: actsAsManager,
      actorEmail: userEmail,
    });
  const legacyManagerAct =
    !hrCanActOnRow &&
    !isEarnRequest &&
    !leaveClosedForManagers &&
    status === "PENDING" &&
    canManagerActOnRequest(rowRecord, {
      hasManagerAccess: actsAsManager,
      hasDmAccess,
      actorEmail: userEmail,
    }) &&
    !assignedPrimaryApprove &&
    !assignedPrimaryReject &&
    !assignedSecondaryReject;
  const showManagerApprove =
    !hrCanActOnRow &&
    !leaveClosedForManagers &&
    !alreadyDecidedByMe &&
    status === "PENDING" &&
    (earnManagerAct ||
      assignedPrimaryApprove ||
      assignedSecondaryApprove ||
      legacyManagerAct);
  const showManagerReject =
    !hrCanActOnRow &&
    !leaveClosedForManagers &&
    !alreadyDecidedByMe &&
    status === "PENDING" &&
    (earnManagerAct ||
      assignedPrimaryReject ||
      assignedSecondaryReject ||
      (legacyManagerAct &&
        canManagerRejectRequest(rowRecord, {
          hasManagerAccess: actsAsManager,
          hasDmAccess,
          actorEmail: userEmail,
        })));
  const secondaryStage = requestSecondaryManagerStatus(rowRecord);
  const hasDualManagers = hasSecondaryLeaveManagers(rowRecord);
  const blockedHint = hrTeamActionBlockedHint(rowRecord, { hasHrAccess, actorEmail: userEmail });
  const rowEmail = requestRowEmail(rowRecord);
  const isAm = rowEmail ? accountManagerEmails.has(rowEmail) : false;
  const employee = String(
    rowRecord.employee_display ??
      rowRecord.name ??
      rowRecord.employee_name ??
      rowRecord.employeeName ??
      rowRecord.email ??
      rowRecord.user_email ??
      "—"
  ).trim();
  const fromDate = String(rowRecord.request_from_date ?? rowRecord.requestFromDate ?? "").trim();
  const toDate = String(rowRecord.request_to_date ?? rowRecord.requestToDate ?? "").trim();
  const isHalfDay = Boolean(
    rowRecord.is_half_day ?? rowRecord.isHalfDay ?? false
  );
  const duration = !fromDate || !toDate ? "—" : fromDate === toDate ? fromDate : `${fromDate} – ${toDate}`;
  const durationDays = isEarnRequest
    ? "1"
    : formatLeaveDaysCount(
        fromDate,
        toDate,
        isHalfDay,
        holidayDates
      );
  const comments = String(rowRecord.comments ?? "").trim();
  const requestTypeLabel = formatUserRequestTypeLabel(rowRequestType);
  const appliedOnRaw = String(
    pickRowField(
      rowRecord,
      "created_at",
      "createdAt",
      "request_raised_date",
      "requestRaisedDate"
    ) ?? ""
  ).trim();
  const appliedOnParsed = appliedOnRaw
    ? new Date(appliedOnRaw)
    : null;
  const appliedOn =
    appliedOnParsed && !Number.isNaN(appliedOnParsed.getTime())
      ? formatApiDate(appliedOnParsed)
      : appliedOnRaw;
  return {
    requestId,
    employee: employee || "—",
    email: rowEmail || null,
    isAccountManager: isAm,
    requestTypeLabel,
    status,
    managerStatus,
    secondaryStatus: secondaryStage,
    hasDualManagers,
    duration,
    isHalfDay,
    days:
      durationDays && durationDays !== "—"
        ? String(durationDays)
        : "—",
    appliedOn,
    employeeComments: comments,
    managerReason,
    hrReason: String(
      pickRowField(rowRecord, "hr_reason", "hrReason") ?? ""
    ).trim(),
    attachmentUrl: String(
      pickRowField(
        rowRecord,
        "reference_file_url",
        "referenceFileUrl"
      ) ?? ""
    ).trim(),
    canApprove: Boolean(hrCanActOnRow || showManagerApprove),
    canReject: Boolean(hrCanActOnRow || showManagerReject),
    blockedHint: blockedHint ?? null,
    requestType: rowRequestType,
    request: rowRecord,
  };
}
