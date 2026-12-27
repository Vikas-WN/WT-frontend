"use client";

import { useState } from "react";

import { EXPENSE_DETAIL_COPY as COPY, EXPENSE_DONE } from "@/constants/expenses";
import { useDecideExpense } from "@/hooks/expenses/useExpenses";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import type { ExpenseClaim, ExpenseDecision } from "@/types/expense";
import { isValidApiDate, todayApiDate } from "@/utils/apiDate";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** Reading the claim, or filling in what one of the buttons needs first. */
type Step = "view" | "reject" | "pay" | "withdraw";

interface DialogButton {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

/** The buttons under an open claim, from what the server says this person may do. */
export function useExpenseDecision(claim: ExpenseClaim, onEdit: (claim: ExpenseClaim) => void, onClose: () => void) {
  const decide = useDecideExpense(claim.id);
  // UI state: which step is showing and what has been typed in it.
  const [step, setStep] = useState<Step>("view");
  const [reason, setReason] = useState("");
  const [reference, setReference] = useState("");
  const [paidOn, setPaidOn] = useState(todayApiDate());

  const run = (decision: ExpenseDecision) =>
    decide.mutate(decision, {
      onSuccess: () => {
        showSuccessToast(EXPENSE_DONE[decision.action]);
        onClose();
      },
      onError: (error) => {
        setStep("view");
        showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.failed));
      },
    });

  const primary: Record<Step, DialogButton | null> = {
    view: claim.can.includes("approve")
      ? { label: COPY.approve, onClick: () => run({ action: "approve" }) }
      : claim.can.includes("pay")
        ? { label: COPY.pay, onClick: () => setStep("pay") }
        : claim.can.includes("edit")
          ? { label: COPY.edit, onClick: () => onEdit(claim) }
          : null,
    reject: { label: COPY.reject, onClick: () => run({ action: "reject", reason: reason.trim() }), disabled: !reason.trim() },
    pay: {
      label: COPY.pay,
      onClick: () => run({ action: "pay", payment_reference: reference.trim(), paid_on: paidOn }),
      disabled: !reference.trim() || !isValidApiDate(paidOn),
    },
    withdraw: { label: COPY.confirmWithdraw, onClick: () => run({ action: "withdraw" }) },
  };

  const viewSecondary = claim.can.includes("reject")
    ? { label: COPY.reject, onClick: () => setStep("reject") }
    : claim.can.includes("withdraw")
      ? { label: COPY.withdraw, onClick: () => setStep("withdraw") }
      : undefined;

  return {
    step,
    reason,
    reference,
    paidOn,
    setReason,
    setReference,
    setPaidOn,
    working: decide.isPending,
    primary: primary[step],
    secondary: step === "view" ? viewSecondary : { label: COPY.back, onClick: () => setStep("view") },
  };
}

export type ExpenseDecisionState = ReturnType<typeof useExpenseDecision>;
