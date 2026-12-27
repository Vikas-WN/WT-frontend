/** A person's own KPI set, read out for HR. Pure and import-free (unit-tested in scripts/tests/personKpis.test.mjs). */

export function weightTotal(rows: readonly { weightage: number | string }[]): number {
  return Math.round(rows.reduce((sum, row) => sum + (Number(row.weightage) || 0), 0) * 100) / 100;
}

/** What to say about the total: a set is meant to add up to 100%. */
export function weightNote(total: number): { ok: boolean; text: string } {
  if (Math.abs(total - 100) < 0.05) return { ok: true, text: "Weights add up to 100%." };
  const gap = Math.round(Math.abs(100 - total) * 100) / 100;
  return { ok: false, text: total > 100 ? `Weights add up to ${total}%, ${gap}% over.` : `Weights add up to ${total}%, ${gap}% short of 100%.` };
}

/** An error to show under the weight box, or null when the value is usable. */
export function weightProblem(raw: string): string | null {
  const n = Number(raw);
  if (raw.trim() === "" || Number.isNaN(n)) return "Enter a weight.";
  return n > 0 && n <= 100 ? null : "Weight must be more than 0 and at most 100.";
}
