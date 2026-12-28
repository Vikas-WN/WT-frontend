/** This year's leave: what is left, what was used, and on which days. No imports, so it can be unit-tested directly. */

type Row = Record<string, unknown>;

export interface LeaveYearFigures {
  carried_forward: number;
  accrued: number;
  credited: number;
  taken_approved: number;
  taken_pending: number;
}

export interface LeaveYearView {
  /** "unset": leave was earned but no balance was ever recorded, so a zero would be wrong. "none": no paid leave at all. */
  state: "ready" | "unset" | "none";
  left: number;
  used: number;
  waiting: number;
  /** Everything there was to use this year: used and left together. */
  total: number;
  /** Total and used are null when the balance doesn't follow from what was earned, such as after HR set it by hand. */
  types: { id: "primary" | "secondary"; total: number | null; used: number | null; left: number }[];
  /** Shares of the bar, in percent. */
  usedShare: number;
  waitingShare: number;
}

const ROUNDING = 0.05;
/** Leave policy: the first 11 days earned in a year are Primary, the rest Secondary. */
const PRIMARY_DAYS = 11;

export function leaveYearView(balance: { primary: number; secondary: number; total: number }, year: LeaveYearFigures | null): LeaveYearView {
  const { total } = balance;
  const used = year?.taken_approved ?? 0;
  const waiting = year?.taken_pending ?? 0;
  const state = !year && total === 0 ? "none" : year && total === 0 && used === 0 && year.credited > 0 ? "unset" : "ready";
  const all = used + Math.max(total, 0);
  const share = (value: number) => (all > 0 ? Math.min(100, (value / all) * 100) : 0);
  const usedShare = share(used);

  const primaryEarned = Math.min(year?.accrued ?? 0, PRIMARY_DAYS);
  const secondaryEarned = (year?.accrued ?? 0) - primaryEarned + (year?.carried_forward ?? 0);
  const primaryUsed = state === "unset" ? 0 : primaryEarned - balance.primary;
  const secondaryUsed = state === "unset" ? 0 : secondaryEarned - balance.secondary;
  const addsUp = year !== null && primaryUsed > -ROUNDING && secondaryUsed > -ROUNDING && Math.abs(primaryUsed + secondaryUsed - used) < ROUNDING;
  return {
    state,
    left: total,
    used,
    waiting,
    total: state === "unset" && year ? year.credited : used + total,
    types: [
      { id: "primary", left: balance.primary, total: addsUp ? primaryEarned : null, used: addsUp ? Math.max(0, primaryUsed) : null },
      { id: "secondary", left: balance.secondary, total: addsUp ? secondaryEarned : null, used: addsUp ? Math.max(0, secondaryUsed) : null },
    ],
    usedShare,
    waitingShare: Math.min(share(waiting), 100 - usedShare),
  };
}

export type LeaveDayState = "USED" | "BOOKED" | "WAITING";

export interface LeaveDay {
  dims: { month: string; weekday: string; type: string; state: LeaveDayState; request: string };
  /** ISO date. */
  date: string;
  days: number;
}

export interface LeaveDayRules {
  types: readonly string[];
  statusOf: (row: Row) => string;
  parseDate: (value: string) => Date | null;
  toKey: (date: Date) => string;
  /** Days off anyway, as ISO dates. */
  holidays: ReadonlySet<string>;
}

const text = (row: Row, key: string) => String(row[key] ?? "").trim();

/**
 * One entry per day of leave in this year that is approved or waiting. Like the server, approved leave counts as used up
 * to the end of this month, and as booked after that. The server's own count of a request (`leave_days`) wins.
 */
export function leaveDaysOf(rows: readonly Row[], today: Date, rules: LeaveDayRules): LeaveDay[] {
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const found: LeaveDay[] = [];
  rows.forEach((row, index) => {
    const type = text(row, "request_type").toUpperCase();
    const status = rules.statusOf(row);
    const waiting = status === "PENDING" || status === "SUBMITTED";
    if (!rules.types.includes(type) || (status !== "APPROVED" && !waiting)) return;
    const from = rules.parseDate(text(row, "request_from_date"));
    const to = rules.parseDate(text(row, "request_to_date")) ?? from;
    if (!from || !to) return;

    const days: { day: Date; units: number }[] = [];
    for (let day = new Date(from); day <= to; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
      if (day.getDay() === 0 || day.getDay() === 6 || rules.holidays.has(rules.toKey(day))) continue;
      const half = row.is_half_day === true || (row.half_day_first === true && day.getTime() === from.getTime()) || (row.half_day_last === true && day.getTime() === to.getTime());
      days.push({ day, units: half ? 0.5 : 1 });
    }
    const counted = days.reduce((sum, { units }) => sum + units, 0);
    const scale = counted > 0 && typeof row.leave_days === "number" ? row.leave_days / counted : 1;
    for (const { day, units } of days) {
      if (day.getFullYear() !== today.getFullYear() || units * scale <= 0) continue;
      found.push({
        dims: { month: String(day.getMonth()), weekday: String((day.getDay() + 6) % 7), type, state: waiting ? "WAITING" : day <= endOfMonth ? "USED" : "BOOKED", request: text(row, "id") || String(index) },
        date: rules.toKey(day),
        days: units * scale,
      });
    }
  });
  return found.sort((a, b) => a.date.localeCompare(b.date));
}
