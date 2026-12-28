import type { ExpenseListProps } from "@/components/dashboard/expenses/ExpenseTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { EXPENSE_COPY as COPY, EXPENSE_STATUS, expenseNextStep } from "@/constants/expenses";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatRupees } from "@/utils/expenses";

/** The same claims on a phone: what and how much on the first line, where it stands on the second. */
export function ExpenseRows({ claims, scope, onOpen }: ExpenseListProps) {
  return (
    <ul className="wt-flush divide-y divide-wt-border">
      {claims.map((claim) => (
        <li key={claim.id}>
          <button type="button" onClick={() => onOpen(claim.id)} className="block w-full px-4 py-3 text-left text-sm hover:bg-wt-surface-2">
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate font-medium text-wt-text">{claim.title}</span>
              <span className="shrink-0 font-medium tabular-nums text-wt-text">{formatRupees(claim.total)}</span>
            </span>
            <span className="mt-1 flex items-center justify-between gap-3 text-xs text-wt-text-muted">
              <span className="min-w-0 truncate">{scope === "mine" ? expenseNextStep(claim) : claim.claimant_name}</span>
              <WtStatusBadge tone={EXPENSE_STATUS[claim.status].tone}>{EXPENSE_STATUS[claim.status].label}</WtStatusBadge>
            </span>
            <span className="mt-1 block text-xs text-wt-text-muted">{COPY.sentOn(formatApiDateDisplay(claim.submitted_at))} · {COPY.itemCount(claim.item_count)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
