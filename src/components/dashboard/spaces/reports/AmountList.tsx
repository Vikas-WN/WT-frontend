import type { ReactNode } from "react";

import { chartNumber } from "@/utils/chartScale";

export interface AmountRow {
  id: string;
  label: ReactNode;
  amount: number;
  /** Instead of the bare number. */
  words?: string;
  /** Of what; without it, of the largest row. */
  of?: number;
}

/** Amounts as a list with a thin bar under each line. The number stands beside it, so it needs no axis and no table. */
export function AmountList({ rows, none }: { rows: readonly AmountRow[]; none: string }) {
  const most = Math.max(...rows.map((row) => row.amount), 1);
  if (rows.length === 0) return <p className="text-sm text-wt-text-muted">{none}</p>;
  return (
    <ul className="max-h-80 space-y-3 overflow-y-auto">
      {rows.map((row) => (
        <li key={row.id} className="text-sm">
          <div className="mb-1 flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-wt-text">{row.label}</span>
            <span className="shrink-0 tabular-nums text-wt-text">{row.words ?? chartNumber(row.amount)}</span>
          </div>
          <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-wt-surface-3"><div className="h-full rounded-full bg-wt-chart-1" style={{ width: `${(row.amount / Math.max(row.of ?? most, 1)) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
