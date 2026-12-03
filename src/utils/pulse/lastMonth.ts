/**
 * "Last month you said…" on the self review: how this month's level for a KPI compares with the level the person gave
 * it last month. Levels only, never scores. Pure and import-free (tested in scripts/tests/pulseLastMonth.test.mjs).
 */

export type LastMonthKind = "first" | "pending" | "up" | "down" | "same";

export interface LastMonthHint {
  kind: LastMonthKind;
  /** Last month's level (1-5); null when there is nothing to compare with. */
  last: number | null;
}

const isLevel = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n >= 1 && n <= 5;

/**
 * - "first": no usable level last month (new KPI, or no submitted review), so nothing is shown.
 * - "pending": last month has a level, this month's is not chosen yet.
 * - "up" / "down" / "same": this month against last month.
 */
export function lastMonthHint(current: number | null | undefined, last: number | null | undefined): LastMonthHint {
  if (!isLevel(last)) return { kind: "first", last: null };
  if (!isLevel(current)) return { kind: "pending", last };
  if (current > last) return { kind: "up", last };
  if (current < last) return { kind: "down", last };
  return { kind: "same", last };
}

/** KPI id → level from a submitted review's ratings. Entries below 1 (a reason typed before a level) are ignored. */
export function levelsByKpi(ratings: ReadonlyArray<{ kpi_id: number; rating: number }>): Map<number, number> {
  const out = new Map<number, number>();
  for (const r of ratings) if (isLevel(r.rating)) out.set(r.kpi_id, r.rating);
  return out;
}
