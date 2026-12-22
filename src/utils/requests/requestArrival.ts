/** Which rows arrived because of the request just sent. Import-free so it can be unit-tested directly. */

export interface Expectation {
  /** Request ids on the list when it was sent. */
  known: readonly string[];
  /** The request that was edited, if it was not a new one. */
  updatedId?: string;
}

/**
 * New requests have a higher id than every known one. Older rows can also appear (a wider date filter), and must not
 * be shown as new.
 */
export function arrivedIds(expectation: Expectation | null, ids: readonly string[]): string[] {
  if (!expectation) return [];
  const { known, updatedId } = expectation;
  if (updatedId) return ids.includes(updatedId) ? [updatedId] : [];
  const highest = Math.max(0, ...known.map(Number).filter(Number.isFinite));
  const fresh = ids.filter((id) => Number(id) > highest);
  // Nothing to compare with (a first request, or a list that had not loaded): only the newest can be ours.
  return known.length ? fresh : fresh.sort((a, b) => Number(b) - Number(a)).slice(0, 1);
}
