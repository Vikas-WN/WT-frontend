"use client";

import { CheckCircle2, TriangleAlert } from "lucide-react";
import { useLeaveImpact } from "@/hooks/leave/useLeaveImpact";
import { cn } from "@/lib/utils";

/** Shown under the dates while requesting leave: is it covered by the balance, or how many of
 *  the days would be Loss of Pay — so nobody finds out only after approval. */
export function LeaveImpactNotice({
  fromDate,
  toDate,
  isHalfDay,
  halfDayFirst,
  halfDayLast,
  enabled,
}: {
  fromDate: string;
  toDate: string;
  isHalfDay: boolean;
  halfDayFirst?: boolean;
  halfDayLast?: boolean;
  enabled: boolean;
}) {
  const { data, isFetching } = useLeaveImpact({ fromDate, toDate, isHalfDay, halfDayFirst, halfDayLast, enabled });
  if (!enabled || (!data && !isFetching)) return null;
  if (!data) return <p className="mt-4 text-xs text-wt-text-muted">Checking against your balance…</p>;

  if (!data.message) return null;
  const lop = data.lop_days > 0;
  const Icon = lop ? TriangleAlert : CheckCircle2;
  const n = (value: number) => `${Number.isInteger(value) ? value : value.toFixed(1)} ${value === 1 ? "day" : "days"}`;
  // Say it with the numbers, not "0 day(s) are covered…": the backend's sentence is kept only when no leave is used.
  const headline =
    data.leave_days <= 0
      ? data.message
      : !lop
        ? `Covered by your balance: ${n(data.leave_days)} of leave.`
        : data.covered_days > 0
          ? `Your balance covers ${n(data.covered_days)}; the other ${n(data.lop_days)} would be Loss of Pay.`
          : data.leave_days === 1
            ? "Your balance doesn't cover this day, so it would be Loss of Pay."
            : `Your balance doesn't cover these ${n(data.leave_days)}, so they would be Loss of Pay.`;
  return (
    <div
      key={lop ? "lop" : "covered"}
      role="status"
      className={cn(
        "wt-notice-in mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm",
        lop
          ? "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        <p className="font-medium">{headline}</p>
        {data.leave_days > 0 ? (
          <p className="mt-0.5 text-xs opacity-80">
            Balance afterwards: {n(Math.max(0, data.balance_after))}. Leave is credited 1.5 days on the last day of every month.
          </p>
        ) : null}
      </div>
    </div>
  );
}
