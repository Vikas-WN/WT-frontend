"use client";

import { DatePickerField, InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { EXPENSE_DETAIL_COPY as COPY, EXPENSE_LIMITS } from "@/constants/expenses";
import type { ExpenseDecisionState } from "@/hooks/expenses/useExpenseDecision";

type DecisionFields = Omit<ExpenseDecisionState, "primary" | "secondary" | "working">;

/** What sending back, paying or withdrawing needs before it can be saved. */
export function ExpenseDecisionFields({ decision }: { decision: DecisionFields }) {
  switch (decision.step) {
    case "reject":
      return <TextAreaField label={COPY.reason} required value={decision.reason} placeholder={COPY.reasonPlaceholder} onChange={decision.setReason} rows={3} maxLength={EXPENSE_LIMITS.reason} />;
    case "pay":
      return (
        <div className="space-y-4">
          <p className="text-sm text-wt-text-muted">{COPY.payHint}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label={COPY.reference} required value={decision.reference} placeholder={COPY.referencePlaceholder} onChange={decision.setReference} />
            <DatePickerField label={COPY.paidOn} required value={decision.paidOn} onChange={decision.setPaidOn} />
          </div>
        </div>
      );
    case "withdraw":
      return <p className="text-sm text-wt-text-muted">{COPY.withdrawHint}</p>;
    default:
      return null;
  }
}
