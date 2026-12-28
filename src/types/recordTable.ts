import type { ReactNode } from "react";

import type { SortDirection } from "@/utils/listSort";

export interface RecordColumn<T> {
  key: string;
  label: string;
  cell: (row: T) => ReactNode;
  sortable?: boolean;
  align?: "right";
  /** For the table cell only, such as a width. */
  className?: string;
  /** Takes the full width of the record on a phone. */
  wide?: boolean;
}

export interface RecordTableProps<T> {
  /** What the list holds, for screen readers. */
  label: string;
  /** The first column names the record; on a phone it is the record's title. */
  columns: readonly RecordColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T, index: number) => string;
  sort?: { key: string; direction: SortDirection };
  onSort?: (key: string) => void;
  actions?: (row: T) => ReactNode;
  actionsLabel?: string;
}
