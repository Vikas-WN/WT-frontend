/** What an employee or a reviewer may do with a time log entry. No imports, so it can be unit-tested directly. */

export function normalizeTimelogStatus(status?: string | null): string {
  return String(status ?? "").trim().toUpperCase();
}

export function isRejectedTimelog(status?: string | null): boolean {
  return normalizeTimelogStatus(status) === "REJECTED";
}

/** A draft, or a cell not saved yet. Only these can be deleted, or changed from a week grid. */
export function isTimelogDraft(status?: string | null): boolean {
  const normalized = normalizeTimelogStatus(status);
  return !normalized || normalized === "DRAFT";
}

export function isApprovedTimelog(status?: string | null): boolean {
  return normalizeTimelogStatus(status) === "APPROVED";
}

/** Everything but an entry waiting for a decision. A rejected entry becomes a draft again; see `isApprovedCorrection`. */
export function isEmployeeTimelogEditable(status?: string | null): boolean {
  return isTimelogDraft(status) || isRejectedTimelog(status) || isApprovedTimelog(status);
}

type ReviewedEntry = { status: string; approved_version?: unknown };

/** Changing this entry goes straight to HR and Admin: it is approved, or was before they sent its correction back. */
export function isApprovedCorrection(entry?: ReviewedEntry | null): boolean {
  return Boolean(entry && (isApprovedTimelog(entry.status) || entry.approved_version));
}

const CORRECTION_REVIEWERS = ["ROLE_HR", "ROLE_ADMIN"];

/** Whether to offer Approve/Reject. Corrections of approved entries are for HR and Admin only (the API enforces it). */
export function canDecideTimelog(entry: ReviewedEntry, roles: readonly string[]): boolean {
  if (!isManagerTimelogDecisionActionable(entry.status)) return false;
  return !entry.approved_version || roles.some((role) => CORRECTION_REVIEWERS.includes(role));
}

/** Entries that take up time in the day. Rejected ones count towards nothing until they are corrected. */
export function countedEntries<T extends { status: string }>(entries: readonly T[]): T[] {
  return entries.filter((entry) => !isRejectedTimelog(entry.status));
}

/** A remark on an entry that is a draft or waiting again belongs to the earlier rejection. */
export function remarkLabel(status?: string | null): string {
  const normalized = normalizeTimelogStatus(status);
  return normalized === "REJECTED" || normalized === "APPROVED" ? "Remark:" : "Earlier remark:";
}

/** Manager Approve/Reject only while pending review. */
export function isManagerTimelogDecisionActionable(status?: string | null): boolean {
  return normalizeTimelogStatus(status) === "SUBMITTED";
}
