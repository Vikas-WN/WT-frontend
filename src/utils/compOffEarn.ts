import { COMP_OFF_COMMENT_MAX_LENGTH, COMP_OFF_EARN_COPY } from "@/constants/compOffEarn";
import type { CompOffGrant } from "@/types/compOff";
import { compareApiDates, formatApiDate, normalizeToApiDate } from "@/utils/apiDate";
import { grantExpiryDate, grantRemainingUnits, grantStatus, pickRowField, requestRowId, requestRowStatus, sortGrantsFifo } from "@/utils/compOff";

export type CompOffRow = Record<string, unknown>;
export type EarnForm = { workedDate: string; projectCode: string; comments: string; primaryManagers: string[]; secondaryManagers: string[] };
export const EMPTY_EARN_FORM: EarnForm = { workedDate: "", projectCode: "", comments: "", primaryManagers: [], secondaryManagers: [] };

/** Two years back from a year ahead, so a claim with an older worked day is not hidden. */
export function defaultClaimRange(today = new Date()): { from: string; to: string } {
  const to = new Date(today);
  to.setFullYear(to.getFullYear() + 1);
  const from = new Date(to);
  from.setDate(from.getDate() - 730);
  return { from: formatApiDate(from), to: formatApiDate(to) };
}

export const workedDateOf = (row: CompOffRow) =>
  normalizeToApiDate(String(pickRowField(row, "worked_date", "workedDate", "request_from_date", "requestFromDate") ?? ""));

/** One row per claim, the latest worked day first. */
export function claimRows(rows: CompOffRow[]): CompOffRow[] {
  const byId = new Map<string, CompOffRow>();
  for (const row of rows) {
    const id = requestRowId(row);
    if (id && !byId.has(id)) byId.set(id, row);
  }
  return [...byId.values()].sort((a, b) => compareApiDates(workedDateOf(b), workedDateOf(a)));
}

/** Credits counted from the approved claims, for when the balance itself cannot be read. */
export function creditsFromClaims(rows: CompOffRow[]): number {
  return rows.reduce((sum, row) => {
    if (requestRowStatus(row) !== "APPROVED") return sum;
    const units = Number(pickRowField(row, "comp_off_units", "compOffUnits", "units", "day_count", "dayCount") ?? NaN);
    const half = pickRowField(row, "is_half_day", "isHalfDay", "half_day", "halfDay") === true;
    return sum + (Number.isFinite(units) && units > 0 ? units : half ? 0.5 : 1);
  }, 0);
}

/** When the first usable credit runs out, or "" when there is none. */
export function nextCreditExpiry(grants: CompOffGrant[], asOf: string): string {
  const usable = grants.filter((grant) => {
    if (grantStatus(grant) !== "ACTIVE" || grantRemainingUnits(grant) <= 0) return false;
    const expiry = normalizeToApiDate(grantExpiryDate(grant));
    return !expiry || compareApiDates(expiry, asOf) >= 0;
  });
  const [nearest] = sortGrantsFifo(usable);
  return nearest ? normalizeToApiDate(grantExpiryDate(nearest)) || grantExpiryDate(nearest) : "";
}

export const earnFormComplete = (form: EarnForm) =>
  Boolean(form.projectCode.trim() && form.workedDate.trim() && form.primaryManagers.length && form.secondaryManagers.length && form.comments.trim());

/** Everything that still has to be filled in or corrected, in the order of the form. */
export function earnFormProblems(form: EarnForm, today: string): string[] {
  const words = COMP_OFF_EARN_COPY.missing;
  const worked = normalizeToApiDate(form.workedDate.trim());
  const comments = form.comments.trim();
  return [
    !form.projectCode.trim() && words.project,
    !worked ? words.worked : compareApiDates(worked, today) > 0 && words.future,
    !form.primaryManagers.length && words.primary,
    !form.secondaryManagers.length && words.secondary,
    !comments ? words.comments : comments.length > COMP_OFF_COMMENT_MAX_LENGTH && words.long,
  ].filter((problem): problem is Exclude<typeof problem, false> => Boolean(problem));
}
