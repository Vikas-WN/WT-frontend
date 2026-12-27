"use client";

import { Trash2 } from "lucide-react";

import { DatePickerField, FileField, InputField, SelectField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { EXPENSE_FORM_COPY as COPY, RECEIPT_ACCEPT, RECEIPT_MAX_BYTES } from "@/constants/expenses";
import type { ExpenseItemDraft, ExpenseItemErrors } from "@/hooks/expenses/useExpenseForm";
import type { ExpenseMeta } from "@/types/expense";

/** One expense in the claim form, with its receipt. */
export function ExpenseItemFields({ number, item, errors, categories, onChange, onReceipt, onRemove }: {
  number: number;
  item: ExpenseItemDraft;
  errors: ExpenseItemErrors;
  categories: ExpenseMeta["categories"];
  onChange: (patch: Partial<ExpenseItemDraft>) => void;
  onReceipt: (file: File | null) => void;
  /** Missing when it is the only expense: a claim needs one. */
  onRemove?: () => void;
}) {
  return (
    <fieldset className="wt-soft-in min-w-0 rounded-2xl border border-wt-border bg-wt-surface-2/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <legend className="float-left text-sm font-semibold text-wt-text">{COPY.item(number)}</legend>
        {onRemove ? (
          <Button type="button" variant="ghost" size="sm" onClick={onRemove} aria-label={`${COPY.removeItem} ${COPY.item(number)}`}>
            <Trash2 className="mr-1 size-4" aria-hidden /> {COPY.removeItem}
          </Button>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <DatePickerField label={COPY.date} required value={item.expense_date} onChange={(expense_date) => onChange({ expense_date })} error={errors.expense_date} />
        <SelectField label={COPY.category} required placeholder={COPY.categoryPlaceholder} value={item.category} options={categories} onChange={(category) => onChange({ category })} error={errors.category} />
        <InputField label={COPY.amount} required inputMode="decimal" value={item.amount} onChange={(amount) => onChange({ amount })} error={errors.amount} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <InputField label={COPY.itemDescription} required value={item.description} placeholder={COPY.itemDescriptionPlaceholder} onChange={(description) => onChange({ description })} error={errors.description} />
        <div>
          <FileField label={COPY.receipt} required accept={RECEIPT_ACCEPT} maxSizeBytes={RECEIPT_MAX_BYTES} currentFileName={item.receipt_name || undefined} onPick={onReceipt} />
          {item.uploading ? <p role="status" className="mt-1 text-xs text-wt-text-muted">{COPY.uploading}</p> : null}
          {errors.receipt_ref ? <p role="alert" className="mt-1 text-xs text-destructive">{errors.receipt_ref}</p> : null}
        </div>
      </div>
    </fieldset>
  );
}
