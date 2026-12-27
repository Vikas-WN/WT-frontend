/**
 * How Pulse insights are read out to HR: averages as rating levels, how much to trust a small sample, and plain verdicts
 * for spread and manager calibration. Pure and import-free (unit-tested in scripts/tests/insightsReading.test.mjs);
 * components turn the level numbers into names with constants/pulseRatings.
 */

export type Level = 1 | 2 | 3 | 4 | 5;

/** The rating level an average belongs to: the nearest whole level, as the backend's `rating_display` buckets it. */
export function levelOf(score: number | null | undefined): Level | null {
  if (score == null || !Number.isFinite(score)) return null;
  return Math.min(5, Math.max(1, Math.round(score))) as Level;
}

/** How many results fall in each level, 1 to 5 (people without a result are left out). */
export function levelCounts(results: readonly (number | null | undefined)[]): Record<Level, number> {
  const counts: Record<Level, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of results) {
    const level = levelOf(r);
    if (level) counts[level] += 1;
  }
  return counts;
}

/** A report covering one month rather than a six-month cycle. */
export function isMonthReport(report: { months: readonly string[] }): boolean {
  return report.months.length === 1;
}

/** How spread out the results are, in words. */
export function spreadVerdict(results: number, stdev: number | null | undefined): string {
  if (results === 0 || stdev == null) return "No results yet";
  if (results === 1) return "Only one result";
  if (stdev < 0.05) return "All results the same";
  if (stdev < 0.35) return "Tightly grouped";
  if (stdev < 0.75) return "Moderately spread";
  return "Widely spread";
}

export type GapTone = "in-line" | "kinder" | "stricter" | "unjudged";

/** A manager's (or everyone's) ratings against self ratings. `gap` = manager − self, in rating points. */
export function gapVerdict(gap: number | null | undefined): { tone: GapTone; label: string } {
  if (gap == null) return { tone: "unjudged", label: "No ratings yet" };
  const size = Math.abs(gap);
  if (size < 0.25) return { tone: "in-line", label: "In line" };
  const kinder = gap > 0;
  const word = kinder ? "kinder" : "stricter";
  const label = size >= 0.75 ? `Much ${word}` : size >= 0.5 ? (kinder ? "Kinder" : "Stricter") : `Slightly ${word}`;
  return { tone: kinder ? "kinder" : "stricter", label };
}

/** One sentence on how managers rate compared with how people rate themselves. */
export function gapSentence(gap: number | null | undefined): string | null {
  if (gap == null) return null;
  const size = Math.abs(gap);
  if (size < 0.25) return "Managers rate in line with how people see themselves.";
  const amount = size >= 0.75 ? "close to a full level" : size >= 0.5 ? "about half a level" : "a little";
  return gap > 0
    ? `Managers rate ${amount} higher than people rate themselves (+${size.toFixed(2)}).`
    : `Managers rate ${amount} lower than people rate themselves (−${size.toFixed(2)}).`;
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Share of a whole as a whole percentage ("33%"); 0% when there is nothing to share. */
export function share(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : "0%";
}

// --- What leadership acts on: the cycle in a few numbers, compared with the previous cycle, and the people behind them.

/** A six-month result below this is "needs attention" (below Meets Expectations), as on the Overview. */
export const ATTENTION_BELOW = 3;
/** Self and manager this far apart (in levels) is a disagreement worth a conversation. */
export const DISAGREEMENT_LEVELS = 1;

export interface PersonResult {
  user_id: number;
  name: string;
  department: string | null;
  employee_average: number | null;
  manager_average: number | null;
  six_month_result: number | null;
  promotion_eligible: boolean;
}

export interface CycleNumbers {
  withResult: number;
  median: number | null;
  promotionReady: number;
  needsAttention: number;
  /** Manager average minus self average across everyone (rating points), or null. */
  gap: number | null;
}

export function cycleNumbers(report: {
  employees: readonly PersonResult[];
  stats: { median: number | null };
  employee_average: number | null;
  manager_average: number | null;
}): CycleNumbers {
  const results = report.employees.filter((e) => e.six_month_result != null);
  return {
    withResult: results.length,
    median: report.stats.median,
    promotionReady: results.filter((e) => e.promotion_eligible).length,
    needsAttention: results.filter((e) => (e.six_month_result as number) < ATTENTION_BELOW).length,
    gap: report.employee_average != null && report.manager_average != null ? report.manager_average - report.employee_average : null,
  };
}

export type Trend = "up" | "down" | "flat";

/** How a number moved since last cycle, in words: "+2 since last cycle", "same as last cycle"; null when there is no
 *  previous cycle to compare with. `decimals` > 0 for averages. */
export function change(
  current: number | null,
  previous: number | null | undefined,
  decimals = 0,
  since: "cycle" | "month" = "cycle"
): { text: string; trend: Trend } | null {
  if (current == null || previous == null) return null;
  const diff = Number((current - previous).toFixed(Math.max(decimals, 0) + 2));
  const shown = decimals ? Math.abs(diff).toFixed(decimals) : String(Math.round(Math.abs(diff)));
  if (Number(shown) === 0) return { text: `same as last ${since}`, trend: "flat" };
  return { text: `${diff > 0 ? "+" : "−"}${shown} since last ${since}`, trend: diff > 0 ? "up" : "down" };
}

/** The people behind the numbers, each list in the order HR would work through it. */
export function peopleToAct(employees: readonly PersonResult[]) {
  const results = employees.filter((e) => e.six_month_result != null);
  const byResult = (a: PersonResult, b: PersonResult) => (b.six_month_result as number) - (a.six_month_result as number);
  const disagreementOf = (e: PersonResult) =>
    e.employee_average != null && e.manager_average != null ? e.manager_average - e.employee_average : null;
  return {
    promotionReady: results.filter((e) => e.promotion_eligible).sort(byResult),
    needsAttention: results.filter((e) => (e.six_month_result as number) < ATTENTION_BELOW).sort((a, b) => byResult(b, a)),
    disagreements: employees
      .filter((e) => {
        const d = disagreementOf(e);
        return d != null && Math.abs(d) >= DISAGREEMENT_LEVELS;
      })
      .sort((a, b) => Math.abs(disagreementOf(b) as number) - Math.abs(disagreementOf(a) as number)),
  };
}

/** Each level's share of the results, for one stacked bar (levels with nobody are kept, at 0). */
export function levelShares(results: readonly (number | null | undefined)[]): { level: Level; count: number; share: number }[] {
  const counts = levelCounts(results);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return ([1, 2, 3, 4, 5] as Level[]).map((level) => ({ level, count: counts[level], share: total ? counts[level] / total : 0 }));
}

export interface BandBreakdown {
  band: string;
  /** Everyone in the band who submitted this cycle. */
  people: number;
  withResult: number;
  meetsOrHigher: number;
  /** Poor Performance to Exceptional; `share` is of the people with a result. */
  levels: { level: Level; count: number; share: number }[];
}

export const NO_BAND = "No band";

/** How many people of one group sit at each level. */
export function groupBreakdown(band: string, people: readonly { six_month_result: number | null }[]): BandBreakdown {
  const levels = levelShares(people.map((p) => p.six_month_result));
  return {
    band,
    people: people.length,
    withResult: levels.reduce((n, l) => n + l.count, 0),
    meetsOrHigher: levels.filter((l) => l.level >= ATTENTION_BELOW).reduce((n, l) => n + l.count, 0),
    levels,
  };
}

/** Per band, how many people sit at each level. `order` is the order the bands are listed in. */
export function bandBreakdown(
  employees: readonly { band?: string | null; six_month_result: number | null }[],
  order: readonly string[]
): BandBreakdown[] {
  return order.map((band) => groupBreakdown(band, employees.filter((e) => (e.band || NO_BAND) === band)));
}

const SHORT_LEVEL: Record<Level, string> = { 1: "Poor", 2: "Below", 3: "Meets", 4: "Above", 5: "Exceptional" };

/** "60% Meets · 30% Above · 10% Exceptional": the levels that have anyone, from Poor up. */
export function mixSentence(row: Pick<BandBreakdown, "levels" | "withResult">): string {
  return row.levels
    .filter((l) => l.count > 0)
    .map((l) => `${share(l.count, row.withResult)} ${SHORT_LEVEL[l.level]}`)
    .join(" · ");
}

/** One month's final score for a person, as Approvals shows it; null when that month isn't approved. */
export function monthFinal(finals: readonly { month: string; score: number }[] | undefined, month: string): number | null {
  return finals?.find((f) => f.month === month)?.score ?? null;
}

// --- By department: the bands inside each department and the people in them.

/** What the backend calls people without a department (`pulse_insights_service`). */
export const NO_DEPARTMENT = "Unassigned";

export interface DepartmentMember {
  user_id: number;
  name: string;
  emp_id: string | null;
  employee_average: number | null;
  manager_average: number | null;
  six_month_result: number | null;
}

export interface DepartmentBand {
  band: string;
  /** Average result of the members who have one; null when none has. */
  average: number | null;
  /** Best result first; people without one last. */
  members: DepartmentMember[];
}

function averageOf(values: readonly (number | null)[]): number | null {
  const real = values.filter((v): v is number => v != null);
  return real.length ? real.reduce((a, b) => a + b, 0) / real.length : null;
}

/** The members of one department grouped by band. `bandOrder` is the order bands are listed everywhere else; a band
 *  not in it goes after those, alphabetically, and "No band" goes last. */
export function bandsInDepartment(
  people: readonly (DepartmentMember & { band?: string | null })[],
  bandOrder: readonly string[]
): DepartmentBand[] {
  const byBand = new Map<string, DepartmentMember[]>();
  for (const p of people) {
    const key = p.band?.trim() || NO_BAND;
    byBand.set(key, [...(byBand.get(key) ?? []), p]);
  }
  const rank = (band: string): number => (band === NO_BAND ? Number.MAX_SAFE_INTEGER : bandOrder.indexOf(band) === -1 ? bandOrder.length : bandOrder.indexOf(band));
  return Array.from(byBand.entries())
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b, undefined, { numeric: true }))
    .map(([band, members]) => ({
      band,
      average: averageOf(members.map((m) => m.six_month_result)),
      members: [...members].sort(
        (a, b) => (b.six_month_result ?? -1) - (a.six_month_result ?? -1) || a.name.localeCompare(b.name)
      ),
    }));
}

/** Everyone in one department (people with no department are under "Unassigned"). */
export function peopleInDepartment<T extends { department: string | null }>(people: readonly T[], department: string): T[] {
  return people.filter((p) => (p.department?.trim() || NO_DEPARTMENT) === department);
}
