"use client";

import type { ReactNode } from "react";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LEAVE_YEAR_COPY as YEAR } from "@/constants/leaveYearSummary";
import { type LeaveDraft, useLeaveDraftImpact } from "@/hooks/leave/useLeavePlan";
import { useMyLeaveBalance } from "@/hooks/leave/useMyLeaveBalance";
import { cn } from "@/lib/utils";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";

const days = (value: number | null | undefined) => {
  const { amount, unit } = formatBalanceDays(value);
  return `${amount} ${unit}`;
};

function Row({ label, hint, children, dot }: { label: string; hint?: string; children: ReactNode; dot?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5" title={hint}>
      <dt className="flex min-w-0 items-center gap-2 text-sm text-wt-text-muted">
        {dot ? <span className={cn("size-2 shrink-0 rounded-full", dot)} aria-hidden /> : null}
        {label}
      </dt>
      <dd className="shrink-0 text-right text-sm font-semibold tabular-nums text-wt-text">{children}</dd>
    </div>
  );
}

function BalanceSkeleton() {
  return (
    <div className="rounded-2xl border border-wt-border bg-wt-surface-1 p-5" aria-hidden>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-9 w-24" />
      <Skeleton className="mt-4 h-1.5 w-full" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-full" />
    </div>
  );
}

/**
 * The person's leave in one calm card that reads the same in a narrow side column or at full width: what is available
 * (with the Primary / Secondary split), comp-off (tracked separately), and this year so far: opening, accrued, and
 * taken (approved, with what is still pending). Replaces the 2x2 icon tiles and the four-column year strip, whose
 * labels and "approved · pending" line wrapped in the side column.
 */
export function LeaveBalanceSummary({
  enabled = true,
  selectedType,
  draft,
}: {
  enabled?: boolean;
  selectedType?: string;
  /** The request being written: the part of the balance it would use is marked on the bar. */
  draft?: LeaveDraft;
}) {
  const { data, isLoading, isError, refetch } = useMyLeaveBalance({ enabled });
  const { data: impact } = useLeaveDraftImpact(draft, Boolean(draft));

  if (isLoading) return <BalanceSkeleton />;
  if (isError) {
    return (
      <p className="text-sm text-rose-700 dark:text-rose-300">
        Couldn&apos;t load your leave balance.{" "}
        <Button type="button" variant="link" className="h-auto p-0 underline" onClick={() => void refetch()}>
          Try again
        </Button>
      </p>
    );
  }
  if (!data?.leave) return null;

  const primary = Math.max(0, Number(data.leave.primary ?? 0));
  const secondary = Math.max(0, Number(data.leave.secondary ?? 0));
  const total = Number(data.leave.total ?? 0);
  const compOff = Number(data.comp_off_balance ?? 0);
  const compOffOnly = String(selectedType ?? "").trim().toUpperCase() === "COMP_OFF";
  const split = primary + secondary;
  const planned = split > 0 ? Math.min(100, ((impact?.covered_days ?? 0) / split) * 100) : 0;

  if (compOffOnly) {
    return (
      <section aria-label="Comp-off balance" className="rounded-2xl border border-wt-border bg-wt-surface-1 p-5">
        <p className="text-sm font-medium text-wt-text-muted">Comp-off available</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-wt-text">
          <AnimatedNumber value={compOff} decimals={Number.isInteger(compOff) ? 0 : 1} />
          <span className="ml-1.5 text-sm font-medium text-wt-text-faint">{formatBalanceDays(compOff).unit}</span>
        </p>
        <p className="mt-1 text-xs text-wt-text-faint">Earned for days you worked; separate from your leave balance.</p>
      </section>
    );
  }

  const year = data.year_summary;
  return (
    <section aria-label="Your leave balance" className="rounded-2xl border border-wt-border bg-wt-surface-1 p-5">
      <p className="text-sm font-medium text-wt-text-muted">Available to take</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-wt-text">
        <AnimatedNumber value={total} decimals={Number.isInteger(total) ? 0 : 1} />
        <span className="ml-1.5 text-sm font-medium text-wt-text-faint">{formatBalanceDays(total).unit}</span>
      </p>

      <div className="relative mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-wt-surface-3" aria-hidden>
        {split > 0 ? (
          <>
            <span className="h-full rounded-full bg-[var(--wt-brand)]" style={{ width: `${(primary / split) * 100}%` }} />
            <span className="h-full flex-1 rounded-full bg-emerald-500" />
            <span className="wt-balance-planned" style={{ width: `${planned}%` }} />
          </>
        ) : null}
      </div>

      <dl className="mt-3">
        <Row label="Primary" dot="bg-[var(--wt-brand)]" hint="Used first">
          {days(primary)}
        </Row>
        <Row label="Secondary" dot="bg-emerald-500" hint="Used once Primary runs out; includes leave carried forward from last year">
          {days(secondary)}
        </Row>
        <Row label="Comp-off" dot="bg-amber-500" hint="Earned for days you worked; not part of the total above">
          {days(compOff)} <span className="font-normal text-wt-text-faint">· separate</span>
        </Row>
      </dl>

      {year ? (
        <div className="mt-4 border-t border-wt-border pt-4">
          <p className="text-xs font-semibold text-wt-text">This year · {year.year}</p>
          <dl className="mt-1">
            <Row label={YEAR.opening} hint={YEAR.openingHint}>
              {days(year.carried_forward)}
            </Row>
            <Row label={YEAR.accrued} hint={YEAR.accruedHint}>
              {days(year.accrued)}
            </Row>
            <Row label={YEAR.taken} hint={YEAR.takenHint}>
              {days(year.taken_approved ?? year.leaves_taken)}
              <span className="block text-xs font-normal text-wt-text-faint">
                {formatBalanceDays(year.taken_pending ?? 0).amount} {YEAR.pending}
              </span>
            </Row>
          </dl>
        </div>
      ) : null}
    </section>
  );
}
