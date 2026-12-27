"use client";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { ExpenseClaimBody } from "@/components/dashboard/expenses/ExpenseClaimBody";
import { ExpenseDecisionFields } from "@/components/dashboard/expenses/ExpenseDecisionFields";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { EXPENSE_DETAIL_COPY as COPY } from "@/constants/expenses";
import { useExpenseDecision } from "@/hooks/expenses/useExpenseDecision";
import { useExpenseClaim } from "@/hooks/expenses/useExpenses";
import type { ExpenseClaim } from "@/types/expense";

interface ClaimDialogProps {
  onEdit: (claim: ExpenseClaim) => void;
  onClose: () => void;
}

function LoadedClaim({ claim, onEdit, onClose }: ClaimDialogProps & { claim: ExpenseClaim }) {
  const decision = useExpenseDecision(claim, onEdit, onClose);
  return (
    <WtFormDialog
      open
      title={claim.title}
      onClose={onClose}
      cancelLabel={COPY.close}
      onSubmit={decision.primary?.onClick}
      submitLabel={decision.primary?.label}
      submitDisabled={decision.primary?.disabled}
      submittingLabel={COPY.working}
      loading={decision.working}
      secondaryAction={decision.secondary}
      maxWidthClass="max-w-2xl"
    >
      {decision.step === "view" ? <ExpenseClaimBody claim={claim} /> : <ExpenseDecisionFields decision={decision} />}
    </WtFormDialog>
  );
}

/** One claim, with the buttons this person may use. */
export function ExpenseClaimDialog({ claimId, onEdit, onClose }: ClaimDialogProps & { claimId: number }) {
  const claim = useExpenseClaim(claimId);
  if (claim.data) return <LoadedClaim key={claim.data.id} claim={claim.data} onEdit={onEdit} onClose={onClose} />;
  return (
    <WtFormDialog open title={claim.isError ? COPY.gone : COPY.loading} onClose={onClose} cancelLabel={COPY.close} maxWidthClass="max-w-2xl">
      {claim.isError ? null : <SectionLoading />}
    </WtFormDialog>
  );
}
