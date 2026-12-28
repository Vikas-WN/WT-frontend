/** Filtering several charts by each other. No imports, so it can be unit-tested directly. */

/** One thing that was measured, with the names it can be grouped and filtered by. */
export interface Fact {
  dims: Readonly<Record<string, string>>;
}
/** What the person picked: at most one value per dimension. */
export type Filters = Readonly<Record<string, string>>;

/** The facts every filter lets through. A chart leaves out its own dimensions, so what wasn't picked stays visible in it. */
export function matching<T extends Fact>(facts: readonly T[], filters: Filters, ownDimensions: readonly string[] = []): T[] {
  const active = Object.entries(filters).filter(([dimension]) => !ownDimensions.includes(dimension));
  return active.length === 0 ? [...facts] : facts.filter((fact) => active.every(([dimension, value]) => fact.dims[dimension] === value));
}

/** Picks these values, or lets go of them when all are already picked. */
export function toggleFilters(filters: Filters, picked: Filters): Filters {
  const isOn = Object.entries(picked).every(([dimension, value]) => filters[dimension] === value);
  if (!isOn) return { ...filters, ...picked };
  return Object.fromEntries(Object.entries(filters).filter(([dimension]) => !(dimension in picked)));
}

export function sumOf<T>(facts: readonly T[], valueOf: (fact: T) => number): number {
  return facts.reduce((sum, fact) => sum + valueOf(fact), 0);
}

/** The average of what is known; null when nothing is. */
export function averageOf<T>(facts: readonly T[], valueOf: (fact: T) => number | null): number | null {
  const known = facts.map(valueOf).filter((value): value is number => value !== null);
  return known.length ? sumOf(known, (value) => value) / known.length : null;
}

export function groupFacts<T extends Fact>(facts: readonly T[], dimension: string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const fact of facts) {
    const value = fact.dims[dimension];
    const group = groups.get(value);
    if (group) group.push(fact);
    else groups.set(value, [fact]);
  }
  return groups;
}

export interface Ranked {
  value: string;
  total: number;
  /** Of everything counted, in whole percent. */
  share: number;
}

/** Totals per value of a dimension, largest first. */
export function rank<T extends Fact>(facts: readonly T[], dimension: string, valueOf: (fact: T) => number): Ranked[] {
  const all = sumOf(facts, valueOf);
  return [...groupFacts(facts, dimension)]
    .map(([value, group]) => ({ value, total: sumOf(group, valueOf) }))
    .sort((a, b) => b.total - a.total || a.value.localeCompare(b.value))
    .map((row) => ({ ...row, share: all > 0 ? Math.round((row.total / all) * 100) : 0 }));
}

/** Change against an earlier period in whole percent; null when there is nothing to compare with. */
export function changePercent(now: number, before: number): number | null {
  return before > 0 ? Math.round(((now - before) / before) * 100) : null;
}

/** 0 for nothing, then 1 to 4 for a quarter of the largest value each. */
export function shade(value: number, largest: number): 0 | 1 | 2 | 3 | 4 {
  if (value <= 0 || largest <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((value / largest) * 4))) as 1 | 2 | 3 | 4;
}
