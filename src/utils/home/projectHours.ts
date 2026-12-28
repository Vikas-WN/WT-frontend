/** Hours per project over a stretch of days. No imports, so it can be unit-tested directly. */

export interface ProjectHoursEntry {
  name: string;
  /** yyyy-mm-dd */
  day: string;
  hours: number;
}

export interface ProjectHours {
  name: string;
  hours: number;
  /** Of all hours in the period, 0 to 100. */
  share: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Most hours first. Past `max` rows, the smallest projects are added up under `otherLabel`. */
export function projectHours(entries: readonly ProjectHoursEntry[], from: string, to: string, max: number, otherLabel: string): { rows: ProjectHours[]; total: number } {
  const byName = new Map<string, number>();
  for (const { name, day, hours } of entries) if (day >= from && day <= to && hours > 0) byName.set(name, (byName.get(name) ?? 0) + hours);
  const sorted = [...byName].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const shown = sorted.length > max ? sorted.slice(0, max - 1) : sorted;
  const rest = sorted.slice(shown.length).reduce((sum, [, hours]) => sum + hours, 0);
  const total = sorted.reduce((sum, [, hours]) => sum + hours, 0);
  const rows = rest > 0 ? [...shown, [otherLabel, rest] as const] : shown;
  return { rows: rows.map(([name, hours]) => ({ name, hours: round(hours), share: Math.round((hours / total) * 100) })), total: round(total) };
}
