"use client";

import { ExpenseClaimBody } from "@/components/dashboard/expenses/ExpenseClaimBody";
import { ExpenseDecisionFields } from "@/components/dashboard/expenses/ExpenseDecisionFields";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { EXPENSE_COPY, EXPENSE_DETAIL_COPY as COPY } from "@/constants/expenses";
import { useExpenseDecision } from "@/hooks/expenses/useExpenseDecision";
import { useExpenseClaim } from "@/hooks/expenses/useExpenses";
import type { ExpenseClaim } from "@/types/expense";

interface ClaimPanelProps {
  onEdit: (claim: ExpenseClaim) => void;
  onClose: () => void;
}

function LoadedClaim({ claim, onEdit, onClose }: ClaimPanelProps & { claim: ExpenseClaim }) {
  const { primary, secondary, working, ...decision } = useExpenseDecision(claim, onEdit, onClose);
  return (
    <SidePanel
      open
      width="lg"
      title={claim.title}
      onClose={onClose}
      footer={
        primary || secondary ? (
          <>
            {primary ? <Button variant="brand" onClick={primary.onClick} disabled={working || primary.disabled}>{working ? COPY.working : primary.label}</Button> : null}
            {secondary ? <Button variant="outline" onClick={secondary.onClick} disabled={working}>{secondary.label}</Button> : null}
          </>
        ) : undefined
      }
    >
      {decision.step === "view" ? null : (
        <div className="mb-5 border-b border-wt-border pb-5">
          <ExpenseDecisionFields decision={decision} />
        </div>
      )}
      <ExpenseClaimBody claim={claim} />
    </SidePanel>
  );
}

/** One claim beside the list, with the buttons this person may use. */
export function ExpenseClaimPanel({ claimId, onEdit, onClose }: ClaimPanelProps & { claimId: number }) {
  const claim = useExpenseClaim(claimId);
  if (claim.data) return <LoadedClaim key={claim.data.id} claim={claim.data} onEdit={onEdit} onClose={onClose} />;
  return (
    <SidePanel open width="lg" title={claim.isError ? COPY.claim : COPY.loading} onClose={onClose}>
      {claim.isError ? (
        <EmptyState className="border-0" title={COPY.gone} action={<Button variant="outline" onClick={() => void claim.refetch()}>{EXPENSE_COPY.retry}</Button>} />
      ) : (
        <FormFieldsSkeleton rows={5} />
      )}
    </SidePanel>
  );
}
