"use client";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { TextAreaField } from "@/components/dashboard/ui/forms";
import { OVERWORK_ACTIONS, OVERWORK_COPY as COPY, OVERWORK_NOTE_MAX } from "@/constants/overwork";
import { useOverworkAnswer } from "@/hooks/overwork/useOverworkAlerts";
import type { OverworkAlert } from "@/types/overwork";

/** The manager says what they did, which closes the alert. Mount it only while it is open. */
export function OverworkAnswerDialog({ alert, onClose }: { alert: OverworkAlert; onClose: () => void }) {
  const form = useOverworkAnswer(alert.id, onClose);
  return (
    <WtFormDialog
      open
      title={COPY.answerTitle(alert.employee_name)}
      description={COPY.answerDescription}
      onClose={onClose}
      onSubmit={form.save}
      submitLabel={COPY.save}
      submittingLabel={COPY.saving}
      loading={form.saving}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium text-wt-text">{COPY.action}</legend>
          {OVERWORK_ACTIONS.map((option) => (
            <label key={option.value} className="flex cursor-pointer items-center gap-3 rounded-md border border-wt-border px-3 py-2 text-sm text-wt-text has-[:checked]:border-wt-brand has-[:checked]:bg-wt-brand-soft">
              <input type="radio" name="overwork-action" value={option.value} checked={form.action === option.value} onChange={() => form.setAction(option.value)} />
              {option.label}
            </label>
          ))}
        </fieldset>
        <TextAreaField label={COPY.note} value={form.note} onChange={form.setNote} rows={3} maxLength={OVERWORK_NOTE_MAX} />
      </div>
    </WtFormDialog>
  );
}
