"use client";

import { useMemo, useState, type ReactNode } from "react";

import { REPORT_TABLE_ROWS } from "@/constants/reports";
import { useClientPagination } from "@/hooks/useClientPagination";
import type { SortDirection } from "@/utils/listSort";

export interface ReportColumn<T> {
  key: string;
  label: string;
  /** Right-aligned, and largest first when you sort by it. */
  numeric?: boolean;
  /** What to sort by, and what is shown unless `render` says otherwise. Null sorts last. */
  value: (row: T) => string | number | null;
  render?: (row: T) => ReactNode;
}

type Sort = { key: string; direction: SortDirection };

function compare(a: string | number | null, b: string | number | null, direction: SortDirection): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
  const order = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });
  return direction === "asc" ? order : -order;
}

/** Sorting and paging of a report that is already fully loaded. */
export function useReportTable<T>(rows: readonly T[], columns: readonly ReportColumn<T>[], initialSort: Sort) {
  // UI state: the column sorted by.
  const [sort, setSort] = useState<Sort>(initialSort);
  const sorted = useMemo(() => {
    const column = columns.find(({ key }) => key === sort.key);
    return column ? [...rows].sort((a, b) => compare(column.value(a), column.value(b), sort.direction)) : rows;
  }, [rows, columns, sort]);
  const pagination = useClientPagination(sorted, { pageSize: REPORT_TABLE_ROWS, resetKeys: [sort.key, sort.direction, rows.length] });

  const sortBy = ({ key, numeric }: ReportColumn<T>) =>
    setSort((current) => (current.key === key ? { key, direction: current.direction === "asc" ? "desc" : "asc" } : { key, direction: numeric ? "desc" : "asc" }));
  return { sort, sortBy, pagination };
}
