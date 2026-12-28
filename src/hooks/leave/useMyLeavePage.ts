"use client";

import { useMemo, useState } from "react";
import { LEAVE_PAGE_COPY as COPY } from "@/constants/leavePage";
import { REQUEST_REVERSAL_COPY } from "@/constants/requestReversal";
import type { RunLeaveAction } from "@/hooks/leave/useLeaveAction";
import type { LeaveDeepLink } from "@/hooks/leave/useLeaveDeepLink";
import { useLeaveRequestForm } from "@/hooks/leave/useLeaveRequestForm";
import { useMyLeaveRequests } from "@/hooks/leave/useMyLeaveRequests";
import { useRequestSend } from "@/hooks/requests/useRequestSend";
import type { LeaveConfirmState } from "@/types/leaveRequestForm";
import { normalizeUserRequestType, userRequestActionLabel } from "@/utils/actionToast";
import { lastMonthToThisMonthRange } from "@/utils/leaveRequestRange";
import { applyListSort, LEAVE_REQUEST_SORT_OPTIONS } from "@/utils/listSort";
import { cancelUserRequest, isAlreadyDecidedUserRequestError, revokeOwnedUserRequest } from "@/utils/userRequest";

/** This page lists leave, optional leave and comp-off usage. Work from home and comp-off credits have their own lists. */
const LISTED_TYPES = new Set(["LEAVE", "OPTIONAL", "COMP_OFF"]);

type Params = {
  active: boolean;
  userEmail: string;
  link: LeaveDeepLink;
  runAction: RunLeaveAction;
  invalidateBalance: () => void;
  confirm: (state: LeaveConfirmState) => void;
};

/** My own leave: the form, my requests, and withdrawing them. */
export function useMyLeavePage({ active, userEmail, link, runAction, invalidateBalance, confirm }: Params) {
  // UI state: the dates on the list. Last month to this month, unless a link points at a request that may be older.
  const [range, setRange] = useState(() => (link.key ? { from: "", to: "" } : lastMonthToThisMonthRange(new Date())));
  const [sortId, setSortId] = useState(LEAVE_REQUEST_SORT_OPTIONS[0].id);
  const [appliedLink, setAppliedLink] = useState(link.key);
  if (link.key !== appliedLink) {
    setAppliedLink(link.key);
    if (link.key) setRange({ from: "", to: "" });
  }

  const requests = useMyLeaveRequests(userEmail, active, range.from, range.to);
  const listed = useMemo(
    () => requests.rows.filter((row) => LISTED_TYPES.has(normalizeUserRequestType(row.request_type ?? row.requestType))),
    [requests.rows]
  );
  const rows = useMemo(() => applyListSort(listed, sortId, LEAVE_REQUEST_SORT_OPTIONS), [listed, sortId]);
  const reload = async () => { await requests.refetch(); };

  /** The request just sent, until its row has been seen under "My requests". */
  const send = useRequestSend(listed, true);
  const form = useLeaveRequestForm({ active, userEmail, runAction, send, reloadRequests: reload });

  const cancelApproved = (requestId: string) =>
    confirm({
      title: REQUEST_REVERSAL_COPY.cancelTitle,
      description: REQUEST_REVERSAL_COPY.cancelDescriptionEmployee,
      confirmLabel: REQUEST_REVERSAL_COPY.cancelConfirm,
      tone: "danger",
      run: () =>
        runAction("Cancel leave request", async () => {
          await cancelUserRequest(Number(requestId));
          invalidateBalance();
          await reload();
        }),
    });

  const removePending = (requestId: string) =>
    confirm({
      title: COPY.confirmDelete.title,
      description: COPY.confirmDelete.description,
      confirmLabel: COPY.confirmDelete.confirm,
      tone: "danger",
      run: () =>
        runAction(userRequestActionLabel("LEAVE", "revoke"), async () => {
          try {
            await revokeOwnedUserRequest(Number(requestId));
          } catch (error) {
            // A reviewer decided it while this list was cached: refresh, so Delete stops being offered.
            if (isAlreadyDecidedUserRequestError(error)) await reload();
            throw error;
          }
          if (form.editingId === requestId) form.reset();
          await reload();
        }),
    });

  return {
    form,
    rows,
    freshIds: send.freshIds,
    loading: requests.isFetching,
    failed: requests.isError,
    refresh: () => void runAction("Refresh my requests", reload),
    retry: () => void reload(),
    range,
    setRange,
    sortId,
    setSortId,
    cancelApproved,
    removePending,
  };
}

export type MyLeave = ReturnType<typeof useMyLeavePage>;
