/** Counting and grouping for the reports. No imports, so it can be unit-tested directly. */

export interface NamedCount {
  name: string;
  value: number;
}

/** Totals by name, largest first. "DEVELOPER" and "Developer" are one group, named as first seen. */
export function sumBy<T>(rows: readonly T[], nameOf: (row: T) => string, valueOf: (row: T) => number = () => 1): NamedCount[] {
  const groups = new Map<string, NamedCount>();
  for (const row of rows) {
    const name = nameOf(row).trim() || "—";
    const group = groups.get(name.toLowerCase());
    if (group) group.value += valueOf(row);
    else groups.set(name.toLowerCase(), { name, value: valueOf(row) });
  }
  return [...groups.values()].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}

/** "2Y 3M" in years; null when nothing usable is recorded. */
export function experienceYears(value: string): number | null {
  const text = value.trim();
  const years = /(\d+(?:\.\d+)?)\s*Y/i.exec(text);
  const months = /(\d+)\s*M/i.exec(text);
  if (years || months) return Number(years?.[1] ?? 0) + Number(months?.[1] ?? 0) / 12;
  return text !== "" && Number.isFinite(Number(text)) ? Number(text) : null;
}

const EXPERIENCE_BANDS = [
  { name: "Under 1 year", from: 0, to: 1 },
  { name: "1 to 3 years", from: 1, to: 3 },
  { name: "3 to 5 years", from: 3, to: 5 },
  { name: "5 to 8 years", from: 5, to: 8 },
  { name: "8 years or more", from: 8, to: Infinity },
] as const;
const UNKNOWN = "Not recorded";

export function experienceBand(value: string): string {
  const years = experienceYears(value);
  return years === null ? UNKNOWN : (EXPERIENCE_BANDS.find((band) => years >= band.from && years < band.to)?.name ?? UNKNOWN);
}

/** People per band, in order, with empty bands left in so the shape is honest. */
export function experienceBands(values: readonly string[]): NamedCount[] {
  const counts = [...EXPERIENCE_BANDS.map(({ name }) => name), UNKNOWN].map((name) => ({ name, value: 0 }));
  for (const value of values) {
    const band = experienceBand(value);
    const group = counts.find(({ name }) => name === band);
    if (group) group.value += 1;
  }
  return counts.filter(({ name, value }) => name !== UNKNOWN || value > 0);
}

export const BENCH_BANDS = [
  { id: "14", name: "Up to 14 days", from: 0, to: 14 },
  { id: "30", name: "15 to 30 days", from: 15, to: 30 },
  { id: "60", name: "31 to 60 days", from: 31, to: 60 },
  { id: "90", name: "61 to 90 days", from: 61, to: 90 },
  { id: "more", name: "Over 90 days", from: 91, to: Infinity },
] as const;

export function benchBandId(days: number | null): string | null {
  return days === null ? null : (BENCH_BANDS.find((band) => days >= band.from && days <= band.to)?.id ?? null);
}

/** The end of a bar's scale: the next round number at or above the largest value. */
export function niceMax(largest: number): number {
  if (largest <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(largest));
  const rounded = [1, 2, 3, 4, 5, 6, 8, 10].map((n) => n * step).find((n) => n >= largest) ?? 10 * step;
  return largest < 10 ? Math.ceil(largest) : rounded;
}

/** The year the April-to-March financial year of `day` starts in. */
export function financialYearOf(day: Date): number {
  return day.getMonth() >= 3 ? day.getFullYear() : day.getFullYear() - 1;
}

/** How many people have each skill as a primary and as a secondary one, most people first. A person counts once per skill. */
export function countSkills(people: ReadonlyArray<{ primary: readonly string[]; secondary: readonly string[] }>): Array<{ name: string; primary: number; secondary: number }> {
  const skills = new Map<string, { name: string; primary: number; secondary: number }>();
  for (const person of people) {
    const seen = new Set<string>();
    for (const kind of ["primary", "secondary"] as const) {
      for (const name of person[kind]) {
        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        const skill = skills.get(key) ?? { name, primary: 0, secondary: 0 };
        skill[kind] += 1;
        skills.set(key, skill);
      }
    }
  }
  return [...skills.values()].sort((a, b) => b.primary + b.secondary - a.primary - a.secondary || a.name.localeCompare(b.name));
}
