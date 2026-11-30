/** Pure helpers that line the next band's KPIs up with the employee's own KPIs (no imports: unit-tested directly). */

export interface NextBandKpiLike {
  kpi_name: string;
  weightage: number | string;
  evaluation_criteria?: string | null;
}

export interface NextBandGroupLike<K extends NextBandKpiLike = NextBandKpiLike> {
  designation: string;
  kpis: K[];
}

export interface NextBandEntry<K extends NextBandKpiLike = NextBandKpiLike> {
  designation: string;
  kpi: K;
}

/** "Individual Task Success (p)" and "individual  task success" are the same KPI. */
export function kpiNameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(\s*p\s*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function flattenNextBand<K extends NextBandKpiLike>(groups: NextBandGroupLike<K>[]): NextBandEntry<K>[] {
  return groups.flatMap((group) => group.kpis.map((kpi) => ({ designation: group.designation, kpi })));
}

/** The next band's version of one of my KPIs (same name, usually a different weight or criteria). */
export function nextBandMatches<K extends NextBandKpiLike>(entries: NextBandEntry<K>[], kpiName: string): NextBandEntry<K>[] {
  const key = kpiNameKey(kpiName);
  return key ? entries.filter((entry) => kpiNameKey(entry.kpi.kpi_name) === key) : [];
}

/** Next-band KPIs none of my KPIs correspond to: new expectations the step up brings. */
export function nextBandNewExpectations<K extends NextBandKpiLike>(entries: NextBandEntry<K>[], myKpiNames: string[]): NextBandEntry<K>[] {
  const mine = new Set(myKpiNames.map(kpiNameKey));
  return entries.filter((entry) => !mine.has(kpiNameKey(entry.kpi.kpi_name)));
}
