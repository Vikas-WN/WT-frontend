/** A day's hours by status. No imports, so it can be unit-tested directly. */

type Entry = { status: string; hours: number };

/** Rejected entries count towards nothing until they are corrected and submitted again. */
export function summarizeDay(entries: readonly Entry[], usualHours: number) {
  const sum = (...statuses: string[]) =>
    Math.round(entries.filter((e) => statuses.includes(e.status.trim().toUpperCase())).reduce((t, e) => t + e.hours, 0) * 100) / 100;
  const count = (status: string) => entries.filter((e) => e.status.trim().toUpperCase() === status).length;
  const approvedHours = sum("APPROVED");
  const pendingHours = sum("SUBMITTED", "PENDING");
  const draftHours = sum("DRAFT");
  return {
    approvedHours,
    pendingHours,
    draftHours,
    loggedHours: Math.round((approvedHours + pendingHours + draftHours) * 100) / 100,
    draftCount: count("DRAFT"),
    rejectedCount: count("REJECTED"),
    /** Enough hours submitted, with nothing left in drafts. */
    complete: usualHours > 0 && draftHours === 0 && approvedHours + pendingHours >= usualHours,
  };
}
