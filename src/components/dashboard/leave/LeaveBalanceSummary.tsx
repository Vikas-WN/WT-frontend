"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LEAVE_PAGE_COPY } from "@/constants/leavePage";
import { LEAVE_YEAR_COPY as YEAR } from "@/constants/leaveYearSummary";
import type { useLeavePlan } from "@/hooks/leave/useLeavePlan";
import { useMyLeaveBalance } from "@/hooks/leave/useMyLeaveBalance";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";

const COPY = LEAVE_PAGE_COPY.balance;
const PLAN = LEAVE_PAGE_COPY.plan;
const TITLE_CLASS = "text-sm font-semibold text-wt-text";

const days = (value: number | null | undefined) => {
  const { amount, unit } = formatBalanceDays(value);
  return `${amount} ${unit}`;
};

function Row({ label, hint, strong, children }: { label: string; hint?: string; strong?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1">
      <dt className="text-sm text-wt-text-muted">{label}{hint ? <span className="block text-xs text-wt-text-faint">{hint}</span> : null}</dt>
      <dd className={strong ? "shrink-0 whitespace-nowrap text-right text-base font-semibold tabular-nums text-wt-text" : "max-w-[70%] shrink-0 text-right text-sm font-medium tabular-nums text-wt-text"}>{children}</dd>
    </div>
  );
}

/** What the request being written would use, and what is left afterwards. The server's figures win where it gives them. */
function PlanRows({ plan, credits, isCompOff }: { plan: ReturnType<typeof useLeavePlan>; credits: number; isCompOff: boolean }) {
  const { strip, dates, impact } = plan;
  if (!strip) return <p className="text-sm text-wt-text-muted">{PLAN.empty}</p>;
  const skipped = PLAN.skippedValue(strip.weekendDays, strip.holidays);
  const creditsLeft = credits - strip.total;
  return (
    <dl>
      <Row label={PLAN.dates}>{dates}</Row>
      <Row label={PLAN.working}>{plan.days > 0 ? days(plan.days) : PLAN.none}</Row>
      {skipped ? <Row label={PLAN.skipped}>{skipped}</Row> : null}
      {impact && impact.lop_days > 0 ? <Row label={PLAN.unpaid}><span className="text-wt-warning">{days(impact.lop_days)}</span></Row> : null}
      {impact && impact.leave_days > 0 ? <Row label={PLAN.after} strong>{days(Math.max(0, impact.balance_after))}</Row> : null}
      {isCompOff && creditsLeft >= 0 ? <Row label={PLAN.after} strong>{days(creditsLeft)}</Row> : null}
    </dl>
  );
}

/** Beside the form: what this request does, then the balance it comes from and this year's figures. */
export function LeaveBalanceSummary({ enabled = true, plan, isCompOff = false }: { enabled?: boolean; plan?: ReturnType<typeof useLeavePlan>; isCompOff?: boolean }) {
  const { data, isLoading, isError, refetch } = useMyLeaveBalance({ enabled });
  const credits = Number(data?.comp_off_balance ?? 0);
  const year = data?.year_summary;

  return (
    <div className="divide-y divide-wt-border [&>section]:py-4 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0">
      {plan ? (
        <section aria-labelledby="leave-plan-title" aria-live="polite">
          <h3 id="leave-plan-title" className={`${TITLE_CLASS} mb-1`}>{PLAN.title}</h3>
          <PlanRows plan={plan} credits={credits} isCompOff={isCompOff} />
        </section>
      ) : null}
      {isLoading ? (
        <section aria-busy="true"><Skeleton className="h-4 w-28" /><Skeleton className="mt-3 h-8 w-24" /><Skeleton className="mt-4 h-4 w-full" /><Skeleton className="mt-2 h-4 w-full" /></section>
      ) : isError ? (
        <section role="alert" className="space-y-2 text-sm text-wt-danger"><p>{COPY.failed}</p><Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>{COPY.retry}</Button></section>
      ) : data?.leave ? (
        <section aria-labelledby="leave-balance-title">
          <h3 id="leave-balance-title" className={TITLE_CLASS}>{COPY.title}</h3>
          <dl className="mt-1">
            <Row label={COPY.available} strong>{days(Number(data.leave.total ?? 0))}</Row>
            <Row label={COPY.primary}>{days(Math.max(0, Number(data.leave.primary ?? 0)))}</Row>
            <Row label={COPY.secondary}>{days(Math.max(0, Number(data.leave.secondary ?? 0)))}</Row>
            <Row label={COPY.compOff} hint={COPY.compOffHint}>{days(credits)}</Row>
          </dl>
        </section>
      ) : null}
      {year ? (
        <section aria-labelledby="leave-year-title">
          <h3 id="leave-year-title" className={TITLE_CLASS}>{COPY.year(year.year)}</h3>
          <dl className="mt-1">
            <Row label={YEAR.opening}>{days(year.carried_forward)}</Row>
            <Row label={YEAR.accrued}>{days(year.accrued)}</Row>
            <Row label={YEAR.taken} hint={year.taken_pending ? COPY.pending(days(year.taken_pending)) : undefined}>{days(year.taken_approved ?? year.leaves_taken)}</Row>
          </dl>
        </section>
      ) : null}
    </div>
  );
}
