"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { RequestStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { COMP_OFF_CREDITS_COPY as COPY } from "@/constants/leaveBalances";
import { useCompOffCreditList } from "@/hooks/comp-off/useCompOffCreditList";

/** The person's comp-off credits and when each one expires, beside the leave form. */
export function CompOffCreditsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const credits = useCompOffCreditList(open);
  return (
    <SidePanel open={open} onClose={onClose} title={COPY.title} description={COPY.hint}>
      {credits.isError ? (
        <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button variant="outline" onClick={() => void credits.refetch()}>{COPY.retry}</Button>} />
      ) : !credits.data ? (
        <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={4} columns={2} /></div>
      ) : credits.data.length === 0 ? (
        <EmptyState title={COPY.empty} description={COPY.emptyHint} />
      ) : (
        <ul className="-my-1 divide-y divide-wt-border">
          {credits.data.map((credit, index) => (
            <li key={`${credit.workedDate}-${index}`} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{credit.projectName}</p>
                <p className="text-xs text-wt-text-muted tabular-nums">{COPY.worked} {credit.workedDate} · {COPY.expires} {credit.expiryDate}</p>
                <p className={credit.daysUntilExpiry > 0 ? "text-xs text-wt-text-muted tabular-nums" : "text-xs font-medium text-wt-danger"}>
                  {credit.daysUntilExpiry > 0 ? COPY.left(credit.daysUntilExpiry) : COPY.expired}
                </p>
              </div>
              <RequestStatusBadge status={credit.status} />
            </li>
          ))}
        </ul>
      )}
    </SidePanel>
  );
}
