/** One request as the team list and its details panel show it. */
export type LeaveRequestDetailView = {
  requestId: string;
  employee: string;
  email: string | null;
  isAccountManager: boolean;
  requestTypeLabel: string;
  /** Overall request status (PENDING / APPROVED / REJECTED). */
  status: string;
  managerStatus: string;
  secondaryStatus: string;
  hasDualManagers: boolean;
  duration: string;
  isHalfDay: boolean;
  days: string;
  appliedOn: string;
  employeeComments: string;
  managerReason: string;
  hrReason: string;
  attachmentUrl: string;
  canApprove: boolean;
  canReject: boolean;
  blockedHint: string | null;
  /** Passed straight back to the approve / reject handlers. */
  requestType: unknown;
  /** The request row, so the status tag can show its approval details. */
  request?: Record<string, unknown> | null;
};
