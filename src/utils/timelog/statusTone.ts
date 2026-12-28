/**
 * Shared status-pill tones for timelog entries (draft / submitted / approved /
 * rejected). These don't map onto the employee-lifecycle `wt-status-badge`
 * tones (active/inactive/invited/serving-notice) in globals.css, so they get
 * their own small semantic palette here — used by both TimelogTable and
 * DayEntriesPanel so the same status always reads the same way everywhere.
 *
 * "pending" is a legacy alias for "submitted": an awaiting-decision entry must
 * not fall through to the neutral "draft" styling, which reads as "not
 * submitted yet" — the opposite of true.
 */
const TIMELOG_STATUS_BADGE_CLASS: Record<string, string> = {
  draft: "border-wt-border-md bg-wt-surface-2 text-wt-text-muted",
  submitted:
    "border-wt-info-line bg-wt-info-soft text-wt-info",
  pending:
    "border-wt-info-line bg-wt-info-soft text-wt-info",
  approved:
    "border-wt-success-line bg-wt-success-soft text-wt-success",
  rejected:
    "border-wt-danger-line bg-wt-danger-soft text-wt-danger",
};

export function timelogStatusBadgeClass(status: string): string {
  const key = String(status ?? "").trim().toLowerCase();
  return TIMELOG_STATUS_BADGE_CLASS[key] ?? TIMELOG_STATUS_BADGE_CLASS.draft;
}
