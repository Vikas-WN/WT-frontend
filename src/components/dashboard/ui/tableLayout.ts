/** Unified typography for all data tables. */
export const WT_TABLE_TEXT_CLASS = "text-sm text-wt-text-muted";

export const WT_TABLE_HEAD_CLASS =
  "h-[var(--wt-row-head)] px-[var(--wt-cell-x)] py-1.5 text-left align-middle text-xs font-medium tracking-normal whitespace-nowrap text-wt-text-muted";

export const WT_TABLE_CELL_CLASS =
  "h-[var(--wt-row)] px-[var(--wt-cell-x)] py-1.5 align-middle whitespace-nowrap text-sm text-wt-text";

/** Tighter row rhythm for dense list tables (e.g. Employee Directory). */
export const WT_TABLE_HEAD_COMPACT_CLASS =
  "h-[var(--wt-row-head)] px-[var(--wt-cell-x)] py-1.5 text-left align-middle text-xs font-medium tracking-normal whitespace-nowrap text-wt-text-muted";

export const WT_TABLE_CELL_COMPACT_CLASS =
  "h-[var(--wt-row)] px-[var(--wt-cell-x)] py-1 align-middle text-sm whitespace-nowrap text-wt-text";

export const WT_TABLE_BODY_CELL_CLASS = WT_TABLE_CELL_CLASS;

/** Sticky header row — layout only; text uses WT_TABLE_HEAD_CLASS on each th. */
export const WT_STICKY_TABLE_HEAD_CLASS = "wt-table-sticky-head [&_tr]:border-b";
