import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface DetailItem {
  label: string;
  /** Leave it empty when nothing is recorded: the list says so. */
  value?: ReactNode;
  wide?: boolean;
}

const EMPTY = "—";

/** The facts of one record as label and value pairs. No boxes around single values. */
export function DetailList({ items, columns = 2, className }: { items: readonly DetailItem[]; columns?: 1 | 2 | 3; className?: string }) {
  return (
    <dl className={cn("grid gap-x-8 gap-y-3 text-sm", columns >= 2 && "sm:grid-cols-2", columns === 3 && "xl:grid-cols-3", className)}>
      {items.map(({ label, value, wide }) => (
        <div key={label} className={cn("min-w-0", wide && "sm:col-span-full")}>
          <dt className="text-xs text-wt-text-muted">{label}</dt>
          <dd className="mt-0.5 break-words font-medium text-wt-text">{value === undefined || value === null || value === "" ? <span className="font-normal text-wt-text-muted">{EMPTY}</span> : value}</dd>
        </div>
      ))}
    </dl>
  );
}
