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

/** Drafts can be edited; a rejected entry can be corrected, which makes it a draft again until it is resubmitted. */
export function isEmployeeTimelogEditable(status?: string | null): boolean {
  return isTimelogDraft(status) || isRejectedTimelog(status);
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
