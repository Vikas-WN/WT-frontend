"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { ExpenseRows } from "@/components/dashboard/expenses/ExpenseRows";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { EXPENSE_COPY as COPY, EXPENSE_STATUS, EXPENSE_WAITING_STATUS, expenseNextStep } from "@/constants/expenses";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import type { ExpenseClaimSummary, ExpenseScope } from "@/types/expense";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatRupees } from "@/utils/expenses";

export interface ExpenseListProps {
  claims: ExpenseClaimSummary[];
  scope: ExpenseScope;
  onOpen: (id: number) => void;
}

/** The claims in one tab: your own with the next step, or an inbox of claims to decide on. */
export function ExpenseTable({ claims, scope, onOpen }: ExpenseListProps) {
  const compact = useCompactViewport();
  if (compact) return <ExpenseRows claims={claims} scope={scope} onOpen={onOpen} />;
  const mine = scope === "mine";
  return (
    <div className="wt-flush w-full overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.claim}</TableHead>
            {mine ? null : <TableHead>{COPY.columns.person}</TableHead>}
            <TableHead>{COPY.columns.sent}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            {mine ? <TableHead>{COPY.columns.next}</TableHead> : null}
            <TableHead className="text-right">{COPY.columns.receipts}</TableHead>
            <TableHead className="text-right">{COPY.columns.total}</TableHead>
            {mine ? null : <TableHead className="w-24"><span className="sr-only">{COPY.columns.decide}</span></TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {claims.map((claim) => (
            <TableRow key={claim.id} className="cursor-pointer" onClick={() => onOpen(claim.id)}>
              <TableCell className="max-w-[22rem]">
                <button type="button" title={claim.title} className="max-w-full truncate text-left font-medium text-wt-text hover:text-wt-brand hover:underline">{claim.title}</button>
              </TableCell>
              {mine ? null : <TableCell><WithFace name={claim.claimant_name} who={personKey({ empId: claim.claimant_emp_id })}>{claim.claimant_name}</WithFace></TableCell>}
              <TableCell className="tabular-nums">{formatApiDateDisplay(claim.submitted_at)}</TableCell>
              <TableCell><WtStatusBadge tone={EXPENSE_STATUS[claim.status].tone}>{EXPENSE_STATUS[claim.status].label}</WtStatusBadge></TableCell>
              {mine ? <TableCell className="text-wt-text-muted">{expenseNextStep(claim)}</TableCell> : null}
              <TableCell className="text-right tabular-nums text-wt-text-muted">{claim.item_count}</TableCell>
              <TableCell className="text-right font-medium tabular-nums">{formatRupees(claim.total)}</TableCell>
              {mine ? null : (
                <TableCell className="text-right">
                  {claim.status === EXPENSE_WAITING_STATUS[scope] ? (
                    <Button type="button" variant="outline" size="sm" aria-label={COPY.reviewClaim(claim.title)}>{COPY.review}</Button>
                  ) : null}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
