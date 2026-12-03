/**
 * Earlier months whose shared review window is still open, for HR's reminder to close them. Individual windows are
 * left out: they close by themselves. Pure and import-free (unit-tested in scripts/tests/pastWindows.test.mjs).
 */
export interface WindowRow {
  id: number;
  cycle_key: string;
  scope: string;
  is_open: boolean;
}

export interface PastOpenMonth {
  month: string;
  /** The rows to close: Everyone alone when it is open (closing it closes both audiences), else each open audience. */
  close: number[];
}

export function pastOpenMonths(rows: readonly WindowRow[], currentMonth: string): PastOpenMonth[] {
  const open = rows.filter((r) => r.is_open && r.scope !== "PERSON" && r.cycle_key < currentMonth);
  return [...new Set(open.map((r) => r.cycle_key))].sort().map((month) => {
    const mine = open.filter((r) => r.cycle_key === month);
    const everyone = mine.find((r) => r.scope === "GLOBAL");
    return { month, close: everyone ? [everyone.id] : mine.map((r) => r.id) };
  });
}
