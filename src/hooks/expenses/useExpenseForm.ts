"use client";

import { useState } from "react";

import { EXPENSE_FORM_COPY as COPY } from "@/constants/expenses";
import { useSaveExpense, useUploadReceipt } from "@/hooks/expenses/useExpenses";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import type { ExpenseClaim, ExpenseItemInput, ExpenseMeta } from "@/types/expense";
import { compareApiDates, formatApiDate, isValidApiDate, todayApiDate } from "@/utils/apiDate";
import { isExpenseAmount, sumExpenseAmounts } from "@/utils/expenses";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export interface ExpenseItemDraft extends ExpenseItemInput {
  /** Stable while rows are added and removed. */
  key: number;
  uploading: boolean;
}

export type ExpenseItemErrors = Partial<Record<keyof ExpenseItemInput, string>>;

let nextKey = 1;

const emptyItem = (): ExpenseItemDraft => ({
  key: nextKey++,
  expense_date: todayApiDate(),
  category: "",
  description: "",
  amount: "",
  receipt_ref: "",
  receipt_name: "",
  uploading: false,
});

const draftsOf = (claim: ExpenseClaim): ExpenseItemDraft[] =>
  claim.items.map(({ expense_date, category, description, amount, receipt_ref, receipt_name }) => ({
    key: nextKey++,
    expense_date,
    category,
    description,
    amount,
    receipt_ref: receipt_ref ?? "",
    receipt_name,
    uploading: false,
  }));

function earliestDate(days: number): string {
  const day = new Date();
  day.setDate(day.getDate() - days);
  return formatApiDate(day);
}

function itemErrors(item: ExpenseItemDraft, maxAgeDays: number): ExpenseItemErrors {
  const errors: ExpenseItemErrors = {};
  if (!isValidApiDate(item.expense_date)) errors.expense_date = COPY.needDate;
  else if (
    compareApiDates(item.expense_date, todayApiDate()) > 0 ||
    compareApiDates(item.expense_date, earliestDate(maxAgeDays)) < 0
  )
    errors.expense_date = COPY.dateRange(maxAgeDays);
  if (!item.category) errors.category = COPY.needCategory;
  if (!item.description.trim()) errors.description = COPY.needDescription;
  if (!isExpenseAmount(item.amount)) errors.amount = COPY.needAmount;
  if (!item.receipt_ref && !item.uploading) errors.receipt_ref = COPY.needReceipt;
  return errors;
}

/** A new claim, or `claim` being changed and sent again. */
export function useExpenseForm(meta: ExpenseMeta, claim: ExpenseClaim | null, onClose: () => void) {
  const save = useSaveExpense(claim?.id ?? null);
  const upload = useUploadReceipt();
  // The form as typed. It reaches the server only when it is sent.
  const [title, setTitle] = useState(claim?.title ?? "");
  const [note, setNote] = useState(claim?.note ?? "");
  const [items, setItems] = useState<ExpenseItemDraft[]>(() => (claim ? draftsOf(claim) : [emptyItem()]));
  // Errors show only after the first try to send; closing a form with changes asks first.
  const [tried, setTried] = useState(false);
  const [changed, setChanged] = useState(false);
  const [confirmingClose, setConfirmingClose] = useState(false);

  const patchItem = (key: number, patch: Partial<ExpenseItemDraft>) => {
    setChanged(true);
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  };

  const pickReceipt = (key: number, file: File | null) => {
    if (!file) return;
    patchItem(key, { uploading: true });
    upload.mutateAsync(file).then(
      (receipt) => patchItem(key, { ...receipt, uploading: false }),
      (error) => {
        patchItem(key, { uploading: false });
        showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.receiptFailed));
      }
    );
  };

  const errors = items.map((item) => itemErrors(item, meta.max_age_days));
  const titleError = title.trim() ? null : COPY.needTitle;
  const valid = !titleError && errors.every((found) => Object.keys(found).length === 0);
  const uploading = items.some((item) => item.uploading);

  const send = () => {
    setTried(true);
    if (!valid || uploading) return;
    save.mutate(
      {
        title: title.trim(),
        note: note.trim() || null,
        items: items.map(({ expense_date, category, description, amount, receipt_ref, receipt_name }) => ({
          expense_date,
          category,
          description: description.trim(),
          amount: amount.trim(),
          receipt_ref,
          receipt_name,
        })),
      },
      {
        onSuccess: () => {
          showSuccessToast(COPY.sent);
          onClose();
        },
        onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.saveFailed)),
      }
    );
  };

  return {
    title,
    note,
    items,
    titleError: tried ? titleError : null,
    itemErrors: tried ? errors : errors.map((): ExpenseItemErrors => ({})),
    total: sumExpenseAmounts(items.map((item) => item.amount)),
    canAdd: items.length < meta.max_items,
    uploading,
    sending: save.isPending,
    confirmingClose,
    setTitle: (value: string) => {
      setChanged(true);
      setTitle(value);
    },
    setNote: (value: string) => {
      setChanged(true);
      setNote(value);
    },
    patchItem,
    pickReceipt,
    addItem: () => setItems((current) => [...current, emptyItem()]),
    removeItem: (key: number) => {
      setChanged(true);
      setItems((current) => current.filter((item) => item.key !== key));
    },
    send,
    requestClose: () => {
      if (save.isPending) return;
      if (changed) setConfirmingClose(true);
      else onClose();
    },
    keepEditing: () => setConfirmingClose(false),
  };
}

export type ExpenseFormState = ReturnType<typeof useExpenseForm>;
