"use client";

import { type Dispatch, type RefObject, type SetStateAction, useState } from "react";
import type { RunLeaveAction } from "@/hooks/leave/useLeaveAction";
import { useDecisionStamp } from "@/hooks/requests/useDecisionStamp";
import { giveFeedback } from "@/lib/feedback";
import { compOffService } from "@/services/compOff.service";
import type { LeaveRow } from "@/services/teamLeaveRequests.service";
import { userRequestActionLabel } from "@/utils/actionToast";
import {
  applyLeaveTeamRequestDecisions,
  extractStatusUpdateData,
  isAlreadyDecidedUserRequestError,
  isCompOffEarnRequestType,
  isDeletedUserRequestError,
  mergeStatusUpdateIntoRow,
  patchLeaveTeamRequestStatus,
  resolveUserRequestId,
  updateUserRequestStatus,
  type UserRequestStatusValue,
} from "@/utils/userRequest";

export type TeamDecisions = Map<string, { status: UserRequestStatusValue; reason?: string }>;

type DecisionScope = {
  userEmail: string;
  setRows: Dispatch<SetStateAction<LeaveRow[]>>;
  /** Decisions made on this page: kept on top of what the server sends until it has caught up. */
  decisions: RefObject<TeamDecisions>;
  /** Drops the cached lists and the balances, then loads the list again. */
  refresh: () => Promise<void>;
  runAction: RunLeaveAction;
};

/** Approve and reject for the team list. The row changes at once; the list is loaded again behind it. */
export function useTeamLeaveDecisions({ userEmail, setRows, decisions, refresh, runAction }: DecisionScope) {
  // UI state: the request being rejected with its reason, and the row that is being saved.
  const [pendingReject, setPendingReject] = useState<{ requestId: string; requestType: unknown } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [teamStatusUpdatingId, setTeamStatusUpdatingId] = useState<string | null>(null);
  const { stamp: stampDecision, stampOf, stampedId } = useDecisionStamp();

  function applyLocalTeamRequestStatus(
    requestId: string,
    status: UserRequestStatusValue,
    reason?: string
  ) {
    decisions.current.set(requestId, { status, reason });
    setRows((prev) =>
      applyLeaveTeamRequestDecisions(
        prev.map((row) => {
          const rowId = resolveUserRequestId(row);
          return rowId === requestId
            ? patchLeaveTeamRequestStatus(row, status, { reason, actorEmail: userEmail })
            : row;
        }),
        decisions.current,
        userEmail
      )
    );
  }

  async function updateEmployeeRequestStatus(
    requestId: string,
    status: UserRequestStatusValue,
    options?: { reason?: string; requireReasonOnReject?: boolean; requestType?: unknown }
  ) {
    const isEarn = isCompOffEarnRequestType(options?.requestType);

    // The request is no longer actionable on the server — another reviewer already
    // decided it, or the employee deleted it — while this manager's list is stale.
    // Re-pull the list so the row updates (or drops) and its Approve/Reject buttons
    // disappear, then re-surface the error so the toast still appears.
    const refreshOnStaleDecision = async (error: unknown): Promise<never> => {
      if (
        isAlreadyDecidedUserRequestError(error) ||
        isDeletedUserRequestError(error)
      ) {
        await refresh();
      }
      throw error;
    };

    if (isEarn) {
      await compOffService
        .updateEarnRequestStatus(
          Number(requestId),
          status === "REJECTED" ? "REJECTED" : "APPROVED",
          options?.reason
        )
        .catch((error): Promise<never> => refreshOnStaleDecision(error));
      const reason = options?.reason?.trim();
      applyLocalTeamRequestStatus(requestId, status, reason);
      stampDecision(requestId, status);
      setRows((prev) =>
        prev.map((row) => {
          const rowId = resolveUserRequestId(row);
          if (rowId !== requestId) return row;
          return patchLeaveTeamRequestStatus(row, status, { reason, actorEmail: userEmail });
        })
      );
      return;
    }

    const res = await updateUserRequestStatus(
      Number(requestId),
      status,
      options
    ).catch((error): Promise<never> => refreshOnStaleDecision(error));
    const updated = extractStatusUpdateData(res);
    giveFeedback(status === "APPROVED" ? "approve" : "reject");
    const reason = options?.reason?.trim();
    applyLocalTeamRequestStatus(requestId, status, reason);
    stampDecision(requestId, status);
    if (updated) {
      setRows((prev) =>
        prev.map((row) => {
          const rowId = resolveUserRequestId(row);
          if (rowId !== requestId) return row;
          return mergeStatusUpdateIntoRow(
            patchLeaveTeamRequestStatus(row, status, { reason, actorEmail: userEmail }),
            updated
          );
        })
      );
    }
  }

  function openRejectDialog(requestId: string, requestType: unknown) {
    setRejectReason("");
    setPendingReject({ requestId, requestType });
  }

  function closeRejectDialog() {
    setPendingReject(null);
    setRejectReason("");
  }

  /** Approve a team/org request from the request detail dialog. Mirrors the
   *  inline row Approve handlers (status update + cache refresh). */
  function approveTeamRequest(requestId: string, requestType: unknown) {
    return runAction(userRequestActionLabel(requestType, "approve"), async () => {
      setTeamStatusUpdatingId(requestId);
      try {
        await updateEmployeeRequestStatus(requestId, "APPROVED", {
          requireReasonOnReject: false,
          requestType,
        });
        void refresh();
      } finally {
        setTeamStatusUpdatingId(null);
      }
    });
  }

  async function confirmRejectRequest() {
    if (!pendingReject) return;
    const reason = rejectReason.trim();
    if (!reason) {
      throw new Error("Reason is required when rejecting a request.");
    }
    const requestId = pendingReject.requestId;
    setTeamStatusUpdatingId(requestId);
    try {
      await updateEmployeeRequestStatus(requestId, "REJECTED", {
        reason,
        requireReasonOnReject: true,
        requestType: pendingReject.requestType,
      });
      closeRejectDialog();
      // Local row is already patched; refresh lists in the background.
      void refresh();
    } finally {
      setTeamStatusUpdatingId(null);
    }
  }

  return {
    stampOf,
    stampedId,
    updatingId: teamStatusUpdatingId,
    approve: approveTeamRequest,
    openReject: openRejectDialog,
    reject: {
      open: Boolean(pendingReject),
      title: pendingReject ? userRequestActionLabel(pendingReject.requestType, "reject") : "Reject request",
      reason: rejectReason,
      onReasonChange: setRejectReason,
      onCancel: closeRejectDialog,
      onConfirm: () =>
        void runAction(pendingReject ? userRequestActionLabel(pendingReject.requestType, "reject") : "Reject request", confirmRejectRequest),
    },
  };
}
