"use client";

import { RequiredMark } from "@/components/ui/required-mark";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import type { ChecklistGroup, ChecklistItem } from "@/utils/pulseChecklist";
import { SubmissionChecklist } from "@/components/dashboard/pulse/SubmissionChecklist";
import { ReadThrough, type EditTarget } from "@/components/dashboard/pulse/employee/review/ReadThrough";
import { PULSE_COPY } from "@/constants/pulseCopy";
import type { ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";

/** Step 4: an HR or Admin reviewer for the roles that must choose one, and a last checklist before sending. */
export function SubmitStep({
  api,
  ctx,
  onJump,
  onEdit,
}: {
  api: ReviewFormApi;
  ctx: ReviewContext;
  onJump: (group: ChecklistGroup, item: ChecklistItem) => void;
  onEdit: (kind: EditTarget, key?: number) => void;
}) {
  const { form, progress, actions } = api;
  return (
    <div className="grid grid-cols-1 gap-4">
      {ctx.reviewerOptions !== null ? (
        <div className="rounded-2xl border border-wt-border bg-wt-surface-1 p-5 sm:p-6">
          <p className="mb-1.5 text-sm font-medium text-wt-text">
            {PULSE_COPY.reviewerFieldLabel} <RequiredMark />
          </p>
          <DropdownSelect
            value={form.reviewer_id ? String(form.reviewer_id) : ""}
            onChange={(v) => actions.patch({ reviewer_id: v ? Number(v) : null })}
            options={ctx.reviewerOptions.map((r) => ({
              value: String(r.id),
              label: `${r.name}${r.emp_id ? ` (${r.emp_id})` : ""}`,
            }))}
            placeholder={ctx.reviewerOptions.length ? PULSE_COPY.reviewerPlaceholder : PULSE_COPY.reviewerEmpty}
            aria-label="Reviewer"
          />
          <p className="mt-1 text-xs text-wt-text-muted">
            Your review goes to the HR or Admin reviewer you choose, instead of project managers.
          </p>
        </div>
      ) : null}

      {/* From xl up the journey panel beside the form already carries this list. */}
      {progress.canSubmit ? null : <SubmissionChecklist groups={progress.checklist} onSelect={onJump} className="xl:hidden" />}

      <ReadThrough api={api} ctx={ctx} onEdit={onEdit} />

      <p className="px-1 text-xs text-wt-text-faint">
        Changes autosave. Once submitted the review is locked, unless it&apos;s sent back to you for changes. Your result is shared when the six-month cycle ends.
      </p>
    </div>
  );
}
