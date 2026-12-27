"use client";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { DatePickerField, SelectField } from "@/components/dashboard/ui/forms";
import { EXPENSE_COPY, EXPENSE_EXPORT_COPY as COPY, EXPENSE_STATUS_OPTIONS } from "@/constants/expenses";
import { useExpenseExport } from "@/hooks/expenses/useExpenseExport";

/** Finance downloads the claims of a period for the books. Mount it only while it is open. */
export function ExpenseExportDialog({ onClose }: { onClose: () => void }) {
  const form = useExpenseExport(onClose);
  return (
    <WtFormDialog
      open
      title={COPY.title}
      description={COPY.description}
      onClose={onClose}
      onSubmit={form.download}
      submitLabel={COPY.submit}
      submittingLabel={COPY.working}
      submitDisabled={!form.valid}
      loading={form.working}
      maxWidthClass="max-w-xl"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <DatePickerField label={COPY.from} required value={form.from} onChange={form.setFrom} />
        <DatePickerField label={COPY.to} required value={form.to} onChange={form.setTo} />
        <SelectField label={EXPENSE_COPY.status} value={form.status} options={EXPENSE_STATUS_OPTIONS} onChange={form.setStatus} />
      </div>
    </WtFormDialog>
  );
}
