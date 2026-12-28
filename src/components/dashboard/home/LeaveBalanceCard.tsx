"use client";

import Link from "next/link";

import { LeaveBalanceNote } from "@/components/dashboard/home/leave-card/LeaveBalanceNote";
import { LeaveRequestRow } from "@/components/dashboard/home/leave-card/LeaveRequestRow";
import { LeaveYearFigures } from "@/components/dashboard/home/leave-card/LeaveYearFigures";
import { CardEmpty, CardError, CardList, CardSkeleton, HomeCard } from "@/components/dashboard/home/HomeCard";
import { HOME_LEAVE_CARD as COPY, HOME_LEAVE_MAX_ROWS } from "@/constants/homeLeaveCard";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useHomeLeaveSummary } from "@/hooks/dashboard/useHomeLeaveSummary";

const LEAVE_HREF = `${DASHBOARD_ROUTES.leave}?tab=my`;

/** What is left, what was used this year, and my requests that are open or coming up. */
export function LeaveBalanceCard() {
  const summary = useHomeLeaveSummary();
  return (
    <HomeCard title={COPY.title} href={LEAVE_HREF} cta={COPY.cta}>
      {summary.balanceStatus === "loading" ? (
        <CardSkeleton rows={4} />
      ) : summary.balanceStatus === "error" ? (
        <CardError onRetry={summary.retry} />
      ) : (
        <>
          {summary.view.state === "none" ? null : <LeaveYearFigures summary={summary} />}
          <LeaveBalanceNote state={summary.view.state} />
          <div className="mt-2 border-t border-wt-border">
            {summary.requestsStatus === "loading" ? (
              <CardSkeleton rows={1} />
            ) : summary.requestsStatus === "error" ? (
              <CardEmpty text={COPY.requestsError} />
            ) : summary.items.length ? (
              <CardList label={COPY.requestsHeading}>
                {summary.items.slice(0, HOME_LEAVE_MAX_ROWS).map((item) => <LeaveRequestRow key={item.id} item={item} />)}
              </CardList>
            ) : (
              <CardEmpty text={COPY.requestsEmpty} action={<Link href={DASHBOARD_ROUTES.leave} className="font-medium text-wt-brand hover:underline">{COPY.requestsEmptyCta}</Link>} />
            )}
          </div>
        </>
      )}
    </HomeCard>
  );
}
