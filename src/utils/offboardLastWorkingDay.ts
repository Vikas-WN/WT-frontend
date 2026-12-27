/** Client-side checks for the "Edit Last Working Day" dialog. No app imports (unit-tested with node). */

export type LastWorkingDayEditIssue = "required" | "invalid" | "beforeResignation" | "unchanged";

const SLASH_DMY = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/** dd/mm/yyyy → comparable yyyymmdd number, or null when not a real calendar date. */
function dmyKey(value: string | null | undefined): number | null {
  const match = SLASH_DMY.exec(String(value ?? "").trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const probe = new Date(year, month - 1, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) {
    return null;
  }
  return year * 10_000 + month * 100 + day;
}

/**
 * First problem with the new Last Working Day, or null when it can be saved.
 * The server re-validates everything (including date of joining, which the list row
 * does not carry); this only gives instant feedback and keeps Save disabled.
 */
export function lastWorkingDayEditIssue(
  value: string,
  current: string | null | undefined,
  resignationDate: string | null | undefined
): LastWorkingDayEditIssue | null {
  if (!value.trim()) return "required";
  const next = dmyKey(value);
  if (next === null) return "invalid";
  const resignation = dmyKey(resignationDate);
  if (resignation !== null && next < resignation) return "beforeResignation";
  if (next === dmyKey(current)) return "unchanged";
  return null;
}
