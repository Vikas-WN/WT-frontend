import { ActivityTimeline } from "@/components/dashboard/ui/ActivityTimeline";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { actorName } from "@/utils/pulse/actorName";
import { formatBusinessDateTime, parseBusinessDateTime } from "@/utils/pulse/reminders";

const EDIT_FIELD_LABELS: Record<string, string> = {
  self_review: "self review",
  employee_kpi_ratings: "employee KPI ratings",
  employee_value_ratings: "employee value ratings",
  manager_kpi_ratings: "manager KPI ratings",
  manager_value_ratings: "manager value ratings",
  manager_comments: "manager comments",
  final_score: "final score",
};

const plainName = (name: string) => name.split("|")[0].trim() || name;

/** Who did what on this review, oldest first. */
export function ActivityTab({ submission }: { submission: MonthlySubmissionItem }) {
  const events: { key: string; when: string | null; who: string; what: string; note?: string }[] = [];
  if (submission.submitted_at) events.push({ key: "submitted", when: submission.submitted_at, who: plainName(submission.employee.name), what: "submitted the self review" });
  if (submission.manager_review?.reviewed_at)
    events.push({
      key: "manager",
      when: submission.manager_review.reviewed_at,
      who: actorName(submission.manager_review.reviewed_by_name, submission.manager_review.reviewed_by, "Manager"),
      what: submission.manager_review.action === "SUBMIT" ? "submitted the review to HR" : "sent it back to the employee",
      note: submission.manager_review.comments || undefined,
    });
  if (submission.admin_review?.reviewed_at)
    events.push({
      key: "hr",
      when: submission.admin_review.reviewed_at,
      who: actorName(submission.admin_review.reviewed_by_name, submission.admin_review.reviewed_by, "HR"),
      what: submission.admin_review.action === "APPROVE" ? "approved it" : submission.admin_review.action === "REJECT_MANAGER" ? "sent it back to the manager" : "sent it back",
      note: submission.admin_review.comments || undefined,
    });
  submission.admin_edits.forEach((e, i) =>
    events.push({ key: `edit-${i}`, when: e.edited_at, who: actorName(e.edited_by_name, e.edited_by), what: `corrected ${e.fields.map((f) => EDIT_FIELD_LABELS[f] ?? f).join(", ")}`, note: e.reason })
  );
  // API datetimes are dd/mm/yyyy (business time): compare them as instants, not as text.
  events.sort((a, b) => (parseBusinessDateTime(a.when) ?? 0) - (parseBusinessDateTime(b.when) ?? 0));
  if (events.length === 0) return <p className="text-sm text-wt-text-muted">Nothing has happened on this review yet.</p>;
  return (
    <ActivityTimeline
      label="What happened on this review"
      entries={events.map((e) => ({ id: e.key, title: <>{e.who} <span className="font-normal">{e.what}</span></>, detail: e.note, when: e.when ? formatBusinessDateTime(e.when) : undefined }))}
    />
  );
}
