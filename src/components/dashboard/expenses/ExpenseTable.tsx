"use client";

import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { EXPENSE_COPY as COPY, EXPENSE_STATUS } from "@/constants/expenses";
import type { ExpenseClaimSummary } from "@/types/expense";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatRupees } from "@/utils/expenses";

/** The claims in one tab. `showPerson` is off on "My claims", where every row is yours. */
export function ExpenseTable({ claims, showPerson, onOpen }: { claims: ExpenseClaimSummary[]; showPerson: boolean; onOpen: (id: number) => void }) {
  return (
    <div className="wt-scroll-x-visible w-full overflow-x-auto">
      <WtTable className="w-full text-sm">
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.claim}</TableHead>
            <TableHead>{showPerson ? COPY.columns.person : COPY.columns.manager}</TableHead>
            <TableHead>{COPY.columns.sent}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            <TableHead className="text-right">{COPY.columns.total}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {claims.map((claim) => (
            <TableRow key={claim.id} className="cursor-pointer" onClick={() => onOpen(claim.id)}>
              <TableCell className="min-w-48">
                <button type="button" className="text-left font-medium text-wt-text hover:underline">{claim.title}</button>
                <p className="mt-0.5 text-xs text-wt-text-muted">{COPY.itemCount(claim.item_count)}</p>
              </TableCell>
              <TableCell>{showPerson ? claim.claimant_name : claim.manager_name}</TableCell>
              <TableCell>{formatApiDateDisplay(claim.submitted_at)}</TableCell>
              <TableCell><WtStatusBadge tone={EXPENSE_STATUS[claim.status].tone}>{EXPENSE_STATUS[claim.status].label}</WtStatusBadge></TableCell>
              <TableCell className="text-right font-medium tabular-nums">{formatRupees(claim.total)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
