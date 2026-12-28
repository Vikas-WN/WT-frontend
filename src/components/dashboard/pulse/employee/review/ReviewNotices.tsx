import { Button } from "@/components/ui/button";
import type { MonthlySubmissionItem } from "@/types/kpi";

/** Why the review came back, in the reviewer's own words. */
export function RevisionNotice({ submission }: { submission: MonthlySubmissionItem }) {
  const byHr = submission.admin_review?.action === "REJECT";
  const comment = (byHr ? submission.admin_review?.comments : submission.manager_review?.comments) || "Update your review and resubmit.";
  return (
    <div className="rounded-lg border border-wt-warning-line bg-wt-warning-soft px-3 py-2.5 text-sm">
      <p className="font-semibold text-wt-text">{byHr ? "HR sent this back for changes" : "Sent back for changes"}</p>
      <p className="mt-0.5 whitespace-pre-wrap text-wt-text [overflow-wrap:anywhere]">{comment}</p>
    </div>
  );
}

/** Another tab or device saved newer work on this review. Saving is paused here so that work is never overwritten. */
export function ConflictNotice({ onReload }: { onReload: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-wt-danger-line bg-wt-danger-soft px-3 py-2.5 text-sm">
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-wt-text">This review was changed somewhere else</p>
        <p className="mt-0.5 text-wt-text">
          Another tab or device saved newer answers, so changes here are paused to avoid overwriting them. Reload to continue from the latest version.
          What you typed on this screen since then won&apos;t be kept.
        </p>
      </div>
      <Button type="button" variant="outline" onClick={onReload}>Reload latest</Button>
    </div>
  );
}
