/** The fields of a monthly submission the approval queue needs (keeps this file free of app imports, so it is unit-testable). */
export interface QueueRow {
  month: string;
  review_status: string | null;
  employee: { email: string };
  /** Who submitted the manager review (the backend refuses that person's final approval). */
  manager_review?: { reviewed_by: string | null } | null;
}

/** Why `ownEmail` may not give this row its final approval, or null if they may. Mirrors the backend: nobody approves
 *  their own review, and whoever reviewed it as its manager can't also approve it (a second person must). */
export function approvalBlock(row: QueueRow, ownEmail?: string | null): "own" | "reviewed-as-manager" | null {
  const own = ownEmail?.trim().toLowerCase();
  if (!own) return null;
  if (row.employee.email.trim().toLowerCase() === own) return "own";
  if ((row.manager_review?.reviewed_by ?? "").trim().toLowerCase() === own) return "reviewed-as-manager";
  return null;
}

/** Manager-reviewed submissions waiting for HR/Admin's final approval, counted per month (newest first). Reviews you
 *  may not approve (your own, or one you reviewed as its manager) are left out. */
export function awaitingApprovalByMonth(rows: readonly QueueRow[], ownEmail?: string | null): { month: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    if (row.review_status !== "MANAGER_SUBMITTED") continue;
    if (approvalBlock(row, ownEmail)) continue;
    counts.set(row.month, (counts.get(row.month) ?? 0) + 1);
  }
  return [...counts].map(([month, count]) => ({ month, count })).sort((a, b) => b.month.localeCompare(a.month));
}
