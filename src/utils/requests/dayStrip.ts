/** The days a request covers, as tiles. Import-free so it can be unit-tested directly. */

export interface StripDay {
  /** yyyy-mm-dd */
  iso: string;
  date: Date;
  /** How much of the day is taken: 0 for a weekend or holiday. */
  taken: 0 | 0.5 | 1;
  /** Why a day is not taken. */
  off?: "weekend" | "holiday";
}

export interface DayStrip {
  days: StripDay[];
  /** Days that did not fit. */
  hidden: number;
  /** Position (0-based, among the shown days) of the last day taken, or -1. */
  lastTaken: number;
  /** All days taken, hidden ones included. */
  total: number;
  /** Days in the range that are not taken, hidden ones included. A holiday at the weekend counts as weekend. */
  weekendDays: number;
  holidays: number;
}

export interface DayStripOptions {
  holidays?: ReadonlySet<string>;
  /** Comp-off usage counts every calendar day. */
  everyDay?: boolean;
  halfFirst?: boolean;
  halfLast?: boolean;
  max?: number;
}

const DEFAULT_MAX = 14;
/** A mistyped year must not build thousands of tiles. */
const LONGEST_DAYS = 366;

export function isoOf(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function offReason(date: Date, options: DayStripOptions): StripDay["off"] {
  if (options.everyDay) return undefined;
  if (date.getDay() === 0 || date.getDay() === 6) return "weekend";
  return options.holidays?.has(isoOf(date)) ? "holiday" : undefined;
}

export function buildDayStrip(from: Date | null, to: Date | null, options: DayStripOptions = {}): DayStrip | null {
  if (!from || !to || to < from) return null;
  const all: StripDay[] = [];
  for (let offset = 0; offset < LONGEST_DAYS; offset += 1) {
    const date = addDays(from, offset);
    if (date > to) break;
    const half = (offset === 0 && options.halfFirst) || (options.halfLast && isoOf(date) === isoOf(to));
    const off = offReason(date, options);
    all.push({ iso: isoOf(date), date, taken: off ? 0 : half ? 0.5 : 1, off });
  }
  const days = all.slice(0, options.max ?? DEFAULT_MAX);
  return {
    days,
    hidden: all.length - days.length,
    lastTaken: days.reduce((last, day, index) => (day.taken ? index : last), -1),
    total: all.reduce((sum, day) => sum + day.taken, 0),
    weekendDays: all.filter((day) => day.off === "weekend").length,
    holidays: all.filter((day) => day.off === "holiday").length,
  };
}

/** The Monday-to-Sunday week around a date. */
export function weekOf(date: Date): Date[] {
  const monday = addDays(date, -((date.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}
