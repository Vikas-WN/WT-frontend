"use client";

import { LeaveBalanceNote } from "@/components/dashboard/home/leave-card/LeaveBalanceNote";
import { CardError } from "@/components/dashboard/home/HomeCard";
import { SummaryStrip, type SummaryItem } from "@/components/dashboard/ui/SummaryStrip";
import { ANALYTICS_COPY } from "@/constants/homeAnalytics";
import { LEAVE_ANALYTICS_COPY as COPY } from "@/constants/homeLeaveCard";
import { useHomeLeaveSummary } from "@/hooks/dashboard/useHomeLeaveSummary";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";

const days = (value: number) => formatBalanceDays(value).amount;
const unit = (value: number) => formatBalanceDays(value).unit;
const HALF_DAY = 0.5;

/** The balance and the year so far. These are the whole year's, whatever is picked in the charts. */
export function LeaveFigures({ year, charted }: { year: number; charted?: { used: number; booked: number } }) {
  const { balanceStatus, view, compOff, retry } = useHomeLeaveSummary();
  if (balanceStatus === "error") return <CardError onRetry={retry} />;

  const known = view.state === "ready";
  const items: SummaryItem[] = [
    { id: "left", label: COPY.left, value: known ? days(view.left) : ANALYTICS_COPY.unknown, hint: view.state === "none" ? undefined : COPY.leftOf(days(view.total)) },
    { id: "used", label: COPY.used, value: days(view.used), hint: COPY.usedHint },
    ...(charted?.booked ? [{ id: "booked", label: COPY.booked, value: days(charted.booked), hint: COPY.bookedHint }] : []),
    { id: "waiting", label: COPY.waiting, value: days(view.waiting), hint: COPY.waitingHint },
    { id: "comp-off", label: COPY.compOff, value: days(compOff), hint: unit(compOff) },
  ];
  const outside = charted ? view.used - charted.used : 0;
  return (
    <>
      <SummaryStrip label={COPY.figures(year)} items={items} loading={balanceStatus === "loading"} />
      {balanceStatus === "ready" ? <LeaveBalanceNote state={view.state} /> : null}
      {outside >= HALF_DAY ? <p className="text-sm text-wt-text-muted">{COPY.outside(days(outside))}</p> : null}
    </>
  );
}
