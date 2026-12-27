/**
 * Whether a talent-pool (BENCH) row is the person's talent-pool time *today*: it has started and not ended.
 *
 * When someone is allocated until a date, the system already books their free time after it as a talent-pool row
 * that starts later (e.g. 01/01/2027). That row is right, but it isn't current: listing it under "Current" made a
 * person just allocated from the talent pool look like they were still in it. Takes parsed dates (null = open) and
 * has no imports, so it can be unit-tested with plain Node.
 */
export function isTalentPoolWindowInEffect(start: Date | null, end: Date | null, today: Date = new Date()): boolean {
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (start && start.getTime() > startOfToday.getTime()) return false;
  if (end && end.getTime() < startOfToday.getTime()) return false;
  return true;
}
