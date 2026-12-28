import Link from "next/link";

import { LeaveRing } from "@/components/dashboard/home/leave-card/LeaveRing";
import { HOME_LEAVE_CARD as COPY, LEAVE_COLORS } from "@/constants/homeLeaveCard";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { useHomeLeaveSummary } from "@/hooks/dashboard/useHomeLeaveSummary";
import { cn } from "@/lib/utils";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";

const days = (value: number | null) => (value === null ? COPY.unknown : formatBalanceDays(value).amount);
const NUMBER_CLASS = "py-1.5 pl-2 text-right tabular-nums";

function Share({ label, value, dot, hint }: { label: string; value: number | null; dot: string; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1" title={hint}>
      <dt className="flex items-center gap-2 text-wt-text-muted"><span className={cn("size-2 shrink-0 rounded-full", dot)} aria-hidden />{label}</dt>
      <dd className="font-medium tabular-nums text-wt-text">{days(value)} <span className="font-normal text-wt-text-muted">{value === null ? null : COPY.days(value)}</span></dd>
    </div>
  );
}

function TypeRow({ label, total, used, left, strong }: { label: string; total: number | null; used: number | null; left: number | null; strong?: boolean }) {
  return (
    <tr className={cn("border-t border-wt-border", strong && "font-semibold")}>
      <th scope="row" className={cn("py-1.5 text-left", strong ? "font-semibold text-wt-text" : "font-normal text-wt-text-muted")}>{label}</th>
      <td className={NUMBER_CLASS}>{days(total)}</td>
      <td className={NUMBER_CLASS}>{days(used)}</td>
      <td className={NUMBER_CLASS}>{days(left)}</td>
    </tr>
  );
}

/** Total, used and available for the year: as a ring, then for each type of leave. */
export function LeaveYearFigures({ summary }: { summary: ReturnType<typeof useHomeLeaveSummary> }) {
  const { compOff, yearSummary: year, view } = summary;
  // Without a recorded balance, what is available isn't known; what was earned and used is.
  const known = (value: number) => (view.state === "unset" ? null : value);
  return (
    <div className="@container">
      {year ? <p className="text-xs text-wt-text-muted">{COPY.year(year.year)}</p> : null}
      {/* Side by side in a wide card, so it stays as low as its neighbours. */}
      <div className="mt-2 grid items-center gap-x-10 gap-y-3 @xl:grid-cols-2">
        <div className="flex items-center gap-5">
          <LeaveRing view={view} />
          <dl className="min-w-0 flex-1 text-sm">
            <Share label={COPY.available} value={known(view.left)} dot={LEAVE_COLORS.left.dot} />
            <Share label={COPY.used} value={view.used} dot={LEAVE_COLORS.used.dot} hint={COPY.usedHint} />
            <Share label={COPY.pending} value={view.waiting} dot={LEAVE_COLORS.waiting.dot} hint={COPY.pendingHint} />
          </dl>
        </div>
        <table aria-label={COPY.table} className="w-full text-sm text-wt-text">
          <thead>
            <tr className="text-xs text-wt-text-muted">
              <th scope="col" className="py-1.5 text-left font-medium">{COPY.type}</th>
              <th scope="col" className={cn(NUMBER_CLASS, "font-medium")} title={COPY.totalHint}>{COPY.total}</th>
              <th scope="col" className={cn(NUMBER_CLASS, "font-medium")}>{COPY.used}</th>
              <th scope="col" className={cn(NUMBER_CLASS, "font-medium")}>{COPY.available}</th>
            </tr>
          </thead>
          <tbody>
            {view.types.map(({ id, total, used, left }) => <TypeRow key={id} label={COPY.types[id]} total={total} used={used} left={known(left)} />)}
            <TypeRow label={COPY.all} total={view.total} used={view.used} left={known(view.left)} strong />
            <TypeRow label={COPY.compOff} total={null} used={null} left={compOff} />
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
        {/* Only when the balance follows from what was earned. */}
        {year && view.types[0].total !== null ? <p className="text-xs text-wt-text-muted">{COPY.earned(days(year.accrued), days(year.carried_forward))}</p> : null}
        <Link href={`${DASHBOARD_ROUTES.home}?view=analytics&scope=leave`} className="py-1 text-sm font-medium text-wt-brand hover:underline">{COPY.explore}</Link>
      </div>
    </div>
  );
}
