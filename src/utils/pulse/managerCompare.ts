/**
 * Manager review helpers: how the manager's levels compare with the employee's (shown before the review goes to HR), and
 * how the team list is filtered and ordered. Levels only, never scores. Pure and import-free (tested in
 * scripts/tests/pulseManagerCompare.test.mjs).
 */

export interface RatedPair {
  title: string;
  /** The employee's level (1-5), or null when not rated. */
  self: number | null;
  /** The manager's level (1-5), or null when not rated yet. */
  mine: number | null;
}

export interface Difference extends RatedPair {
  kind: "higher" | "lower";
}

export interface Comparison {
  same: number;
  higher: number;
  lower: number;
  /** Only the items that differ, biggest gap first. */
  differences: Difference[];
}

const isLevel = (n: number | null): n is number => n != null && n >= 1 && n <= 5;

/** Items rated by both sides are compared; an item either side hasn't rated is left out. */
export function compareRatings(pairs: readonly RatedPair[]): Comparison {
  const out: Comparison = { same: 0, higher: 0, lower: 0, differences: [] };
  for (const pair of pairs) {
    if (!isLevel(pair.self) || !isLevel(pair.mine)) continue;
    if (pair.mine === pair.self) out.same += 1;
    else {
      const kind = pair.mine > pair.self ? "higher" : "lower";
      out[kind] += 1;
      out.differences.push({ ...pair, kind });
    }
  }
  out.differences.sort((a, b) => Math.abs(b.mine! - b.self!) - Math.abs(a.mine! - a.self!));
  return out;
}

export type TeamStatus = "sent-back" | "in-progress" | "not-started";

export interface TeamRowLike {
  review_status: string | null;
  manager_draft?: { updated_by?: unknown } | null;
}

/** Sent back by HR beats in progress (someone already entered ratings) beats not started. */
export function teamStatus(row: TeamRowLike): TeamStatus {
  if (row.review_status === "NEEDS_MANAGER_REVIEW") return "sent-back";
  return row.manager_draft?.updated_by ? "in-progress" : "not-started";
}

/** Longest waiting first; rows with no known wait go last. Stable for equal waits. */
export function byLongestWaiting<T>(rows: readonly T[], waitedDays: (row: T) => number | null): T[] {
  return rows
    .map((row, index) => ({ row, index, days: waitedDays(row) }))
    .sort((a, b) => (b.days ?? -1) - (a.days ?? -1) || a.index - b.index)
    .map((x) => x.row);
}
