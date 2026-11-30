"use client";

import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import type { ChecklistGroup, ChecklistItem } from "@/utils/pulseChecklist";
import { SubmissionChecklist } from "@/components/dashboard/pulse/SubmissionChecklist";
import { PULSE_COPY } from "@/constants/pulseCopy";
import type { ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";

/** Step 4: an HR or Admin reviewer for the roles that must choose one, and a last checklist before sending. */
export function SubmitStep({
  api,
  ctx,
  onJump,
}: {
  api: ReviewFormApi;
  ctx: ReviewContext;
  onJump: (group: ChecklistGroup, item: ChecklistItem) => void;
}) {
  const { form, progress, actions } = api;
  return (
    <div className="grid gap-4">
      {ctx.reviewerOptions !== null ? (
        <div className="rounded-2xl border border-wt-border bg-wt-surface-1 p-5 sm:p-6">
          <p className="mb-1.5 text-sm font-medium text-wt-text">
            {PULSE_COPY.reviewerFieldLabel} <span className="text-rose-600">*</span>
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

      <aside className="space-y-3">
        <SubmissionChecklist groups={progress.checklist} onSelect={onJump} />
        <p className="px-1 text-xs text-wt-text-faint">
          Changes autosave. Once submitted the review is locked, unless it&apos;s sent back to you for changes.
        </p>
      </aside>
    </div>
  );
}
