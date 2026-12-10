import type { ReactNode } from "react";
import type { ListSortOption } from "@/utils/listSort";

export type WorkspaceRecord = Record<string, unknown | ReactNode>;
export type WorkspaceTableProps = {
  title?: string;
  columns: string[];
  rows: WorkspaceRecord[];
  emptyLabel: string;
  compact?: boolean;
  sortOptions?: ListSortOption<Record<string, unknown>>[];
  defaultSortId?: string;
  sortId?: string;
  onSortIdChange?: (sortId: string) => void;
  paginate?: boolean;
  pageSize?: number;
  resetPaginationKeys?: readonly unknown[];
  maxHeightClass?: string;
  scrollChain?: boolean;
  /** Options for one row (buttons). Adds an "Actions" column pinned to the right on desktop, and a footer on each
   *  record on phones, so they stay reachable when the table scrolls sideways. Omit for a read-only table. */
  rowActions?: (row: WorkspaceRecord) => ReactNode;
  rowActionsLabel?: string;
};
export type RecordListProps = { columns: string[]; rows: WorkspaceRecord[]; rowActions?: (row: WorkspaceRecord) => ReactNode };
