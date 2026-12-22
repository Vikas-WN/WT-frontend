/** Which entries just changed to "submitted", so only those play the change. No imports, so it can be unit-tested. */

export type SubmitWave = {
  /** yyyy-mm-dd */
  dateKey: string;
  /** Each entry's status just before the submit; an entry that is not here was created by it. */
  before: ReadonlyMap<number, string>;
};

const DONE = new Set(["SUBMITTED", "PENDING", "APPROVED"]);
const normalize = (status: string) => status.trim().toUpperCase();

export function startWave(dateKey: string, entries: readonly { id: number; status: string }[]): SubmitWave {
  return { dateKey, before: new Map(entries.map((entry) => [entry.id, normalize(entry.status)])) };
}

/** The colour an entry changes from, or undefined when this submit did not touch it. */
export function waveOrigin(entry: { id: number; status: string }, wave: SubmitWave | null): "draft" | "rejected" | undefined {
  if (!wave || normalize(entry.status) !== "SUBMITTED") return undefined;
  const before = wave.before.get(entry.id);
  if (before && DONE.has(before)) return undefined;
  return before === "REJECTED" ? "rejected" : "draft";
}
