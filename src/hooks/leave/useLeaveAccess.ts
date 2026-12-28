"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { formatApiDate } from "@/utils/apiDate";
import { requestRowEmail } from "@/utils/learning/onboardOptions";
import { hasDmRole, isAccountManagerEmployeeUser } from "@/utils/roles";
import { listScopedUserRequests } from "@/utils/userRequest";

/** Who is looking at the leave pages, and which team views they may open. The server decides again on every call. */
export function useLeaveAccess() {
  const { user } = useAuth();
  const userEmail = useMemo(() => String(user?.email ?? "").trim(), [user?.email]);
  const userRoles = user?.roles ?? [];
  const hasHrAccess = userRoles.includes("ROLE_HR") || userRoles.includes("ROLE_ADMIN");
  const hasManagerAccess = userRoles.includes("ROLE_MANAGER");
  const hasDmAccess = hasDmRole(userRoles);
  // Account Managers can be named as a primary manager on a leave / WFH / comp-off request (the backend's approver
  // picker accepts them), so they get the same routed team inbox as a Project or Delivery Manager.
  const hasAmAccess = userRoles.includes("ROLE_AM");

  // Someone without a manager role can still be named as an approver: found by asking for requests that are not theirs.
  const [hasPrimaryLeaveInbox, setHasPrimaryLeaveInbox] = useState(false);

  useEffect(() => {
    if (hasManagerAccess || hasHrAccess || hasDmAccess || hasAmAccess || !userEmail) {
      setHasPrimaryLeaveInbox(false);
      return;
    }
    let cancelled = false;
    const selfEmail = userEmail.trim().toLowerCase();
    void (async () => {
      try {
        const now = new Date();
        const from = formatApiDate(new Date(now.getFullYear() - 1, 0, 1));
        const to = formatApiDate(new Date(now.getFullYear() + 1, 11, 31));
        const rows = await listScopedUserRequests({
          fromDate: from,
          toDate: to,
          requestType: "LEAVE",
          size: 5,
        });
        const optionalRows = await listScopedUserRequests({
          fromDate: from,
          toDate: to,
          requestType: "OPTIONAL",
          size: 5,
        });
        // Without manager role, /userRequest may fall back to the actor's own leave —
        // only treat other employees' leave as a primary-manager inbox.
        const inboxRows = [...rows, ...optionalRows].filter((row) => {
          const email = requestRowEmail(row).trim().toLowerCase();
          return Boolean(email) && email !== selfEmail;
        });
        if (!cancelled) setHasPrimaryLeaveInbox(inboxRows.length > 0);
      } catch {
        if (!cancelled) setHasPrimaryLeaveInbox(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userEmail, hasManagerAccess, hasHrAccess, hasDmAccess, hasAmAccess]);

  return {
    signedIn: Boolean(user),
    userEmail,
    hasHrAccess,
    hasManagerAccess,
    hasDmAccess,
    hasAmAccess,
    hasPrimaryLeaveInbox,
    canViewTeamLeave: hasManagerAccess || hasHrAccess || hasDmAccess || hasAmAccess || hasPrimaryLeaveInbox,
    // Everyone holds the project-allocated side of the split. Managers see it scoped to the allocated employees routed
    // to them; HR sees every allocated employee.
    canViewOrgLeaveRequests: hasHrAccess || hasManagerAccess || hasDmAccess || hasAmAccess,
    submitsToHrForReview: isAccountManagerEmployeeUser(userRoles),
  };
}

export type LeaveAccess = ReturnType<typeof useLeaveAccess>;
