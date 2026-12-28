import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import type { ManagerReviewDraftApi } from "@/components/dashboard/pulse/manager/useManagerReviewDraft";
import { ProgressBar } from "@/components/dashboard/pulse/shared/ProgressBar";
import { PULSE_COPY } from "@/constants/pulseCopy";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { formatMonthLabel } from "@/utils/pulseMonth";

const SAVE_LABEL = { idle: "", saving: "Saving…", saved: "Saved", error: "Couldn't save. It tries again on your next change." } as const;

interface ReviewHeaderProps {
  submission: MonthlySubmissionItem;
  draft: ManagerReviewDraftApi;
  done: number;
  total: number;
  /** The other managers on this review. */
  others: readonly string[];
  /** What HR wrote when they sent it back. */
  hrNote: string | null | undefined;
}

/** Whose review this is, how far it is, and anything that changes what the manager should do. */
export function ReviewHeader({ submission, draft, done, total, others, hrNote }: ReviewHeaderProps) {
  const { employee } = submission;
  const { decided } = draft;
  return (
    <header className="space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="flex min-w-0 items-center gap-3">
          <PersonFace name={employee.name} who={personKey({ email: employee.email })} size="md" />
          <div className="min-w-0">
          <h2 className="text-lg font-semibold text-wt-text">{employee.name}</h2>
          <p className="text-sm text-wt-text-muted">{formatMonthLabel(submission.month)} · {employee.emp_id ?? employee.email}{others.length > 0 ? ` · Reviewing together with ${others.join(", ")}` : ""}</p>
          </div>
        </div>
        <div className="w-full shrink-0 sm:w-40">
          <p className="flex justify-between text-sm text-wt-text-muted"><span className="tabular-nums">{done} of {total} done</span><span aria-live="polite">{SAVE_LABEL[draft.saveState]}</span></p>
          <ProgressBar done={done} total={total} label="Your review" className="mt-1.5" />
        </div>
      </div>
      {decided ? (
        <p role="status" className="rounded-lg border border-wt-success-line bg-wt-success-soft px-3 py-2 text-sm text-wt-text"><b className="font-semibold">{decided.by ? `${decided.by.name} has already decided this review.` : "This review has already been decided."}</b> Nothing more is needed from you.</p>
      ) : (
        <p role="status" className="text-sm text-wt-text-muted">{draft.coEditor ? `${draft.coEditor.name} is editing. ` : ""}{PULSE_COPY.sharedDraftHint}</p>
      )}
      {hrNote ? (
        <p className="rounded-lg border border-wt-warning-line bg-wt-warning-soft px-3 py-2 text-sm text-wt-text">
          <b className="font-semibold">HR sent this back to you: </b>{hrNote}
          <span className="mt-1 block text-wt-text-muted">Your previous ratings are filled in. Change what needs changing and submit to HR again, or use &ldquo;{PULSE_COPY.managerSendBackLabel(employee.name)}&rdquo; if {employee.name.split("|")[0].trim()} needs to redo their part.</span>
        </p>
      ) : null}
    </header>
  );
}
