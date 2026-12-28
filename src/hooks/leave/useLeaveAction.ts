"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/api/error";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { formatActionErrorMessage, formatActionSuccessMessage } from "@/utils/actionToast";

/** Runs one leave action at a time: the page waits, then says how it went. Leaving the page meanwhile asks first. */
export function useLeaveAction() {
  // UI state: whether an action is running, and what it is called.
  const [actionLoading, setActionLoading] = useState(false);
  const [actionBusyLabel, setActionBusyLabel] = useState<string | null>(null);

  async function runAction(
    label: string,
    fn: () => Promise<unknown>
  ) {
    setActionLoading(true);
    setActionBusyLabel(label);
    try {
      const result = await fn();
      // `false` means the action already told the person what is missing.
      if (result === false) return;

      showSuccessToast(formatActionSuccessMessage(label));
    } catch (error) {
      const backendMessage =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "";
      showErrorToast(formatActionErrorMessage(label, backendMessage));
    } finally {
      setActionBusyLabel(null);
      setActionLoading(false);
    }
  }

  useEffect(() => {
    if (!actionLoading) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [actionLoading]);

  return { actionLoading, actionBusyLabel, runAction };
}

export type RunLeaveAction = ReturnType<typeof useLeaveAction>["runAction"];
