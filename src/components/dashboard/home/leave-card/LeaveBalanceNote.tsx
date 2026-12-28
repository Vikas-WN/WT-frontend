"use client";

import Link from "next/link";

import { HOME_LEAVE_CARD as COPY } from "@/constants/homeLeaveCard";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useHomeRoles } from "@/hooks/dashboard/useHomeRoles";
import type { LeaveYearView } from "@/utils/home/leaveYear";

/** Why there is no balance to show, and for HR and Admin the page where one is added. */
export function LeaveBalanceNote({ state }: { state: LeaveYearView["state"] }) {
  const { seesEveryone } = useHomeRoles();
  if (state === "ready") return null;
  return (
    <p className="text-sm text-wt-text-muted">
      {state === "none" ? COPY.none : COPY.unset}
      {state === "unset" && seesEveryone ? <> <Link href={`${DASHBOARD_ROUTES["leave-team"]}?tab=balances`} className="font-medium text-wt-brand hover:underline">{COPY.unsetAction}</Link></> : null}
    </p>
  );
}
