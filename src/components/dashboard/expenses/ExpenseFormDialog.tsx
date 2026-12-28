"use client";

import { Plus } from "lucide-react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { ExpenseItemFields } from "@/components/dashboard/expenses/ExpenseItemFields";
import { InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EXPENSE_FORM_COPY as COPY, EXPENSE_LIMITS } from "@/constants/expenses";
import { useExpenseForm } from "@/hooks/expenses/useExpenseForm";
import type { ExpenseClaim, ExpenseMeta } from "@/types/expense";
import { formatRupees } from "@/utils/expenses";

/** Start a claim, or change one that is still with the manager or was sent back. Mount it only while it is open. */
export function ExpenseFormDialog({ meta, claim, onClose }: { meta: ExpenseMeta; claim: ExpenseClaim | null; onClose: () => void }) {
  const form = useExpenseForm(meta, claim, onClose);
  const canSend = Boolean(meta.manager_name);

  return (
    <>
      <WtFormDialog
        open
        title={claim ? COPY.editTitle : COPY.newTitle}
        description={meta.manager_name ? COPY.approver(meta.manager_name) : COPY.noManager}
        onClose={form.requestClose}
        onSubmit={canSend ? form.send : undefined}
        submitLabel={claim ? COPY.resend : COPY.send}
        submittingLabel={COPY.sending}
        submitDisabled={form.uploading}
        loading={form.sending}
        maxWidthClass="max-w-3xl"
      >
        {canSend ? (
          <div className="space-y-5">
            <InputField label={COPY.claimTitle} required value={form.title} placeholder={COPY.claimTitlePlaceholder} onChange={form.setTitle} error={form.titleError} />
            {form.items.map((item, index) => (
              <ExpenseItemFields
                key={item.key}
                number={index + 1}
                item={item}
                errors={form.itemErrors[index]}
                categories={meta.categories}
                onChange={(patch) => form.patchItem(item.key, patch)}
                onReceipt={(file) => form.pickReceipt(item.key, file)}
                onRemove={form.items.length > 1 ? () => form.removeItem(item.key) : undefined}
              />
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-wt-border py-3">
              <Button type="button" variant="outline" onClick={form.addItem} disabled={!form.canAdd}>
                <Plus className="mr-1 size-4" aria-hidden /> {COPY.addItem}
              </Button>
              <p className="text-sm text-wt-text-muted" aria-live="polite">
                {COPY.total} <span className="ml-1 text-lg font-semibold tabular-nums text-wt-text">{formatRupees(form.total)}</span>
              </p>
            </div>
            <TextAreaField label={COPY.note} value={form.note} onChange={form.setNote} rows={2} maxLength={EXPENSE_LIMITS.note} />
          </div>
        ) : null}
      </WtFormDialog>
      <ConfirmDialog
        open={form.confirmingClose}
        title={COPY.discardTitle}
        description={COPY.discardDescription}
        confirmLabel={COPY.discard}
        cancelLabel={COPY.keepEditing}
        tone="danger"
        onConfirm={onClose}
        onCancel={form.keepEditing}
      />
    </>
  );
}
