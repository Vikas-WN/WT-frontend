/** Shared layout class names for sections, forms, and detail tables. */

import { cn } from "@/lib/utils";

/** Generous page rhythm — avoids cramped stacks. */
export const PAGE_STACK_CLASS = "space-y-4";
export const SECTION_STACK_CLASS = PAGE_STACK_CLASS;
export const SECTION_HEADER_CLASS =
  "mb-3 border-b border-wt-border pb-3";
export const SECTION_TITLE_CLASS =
  "text-base font-semibold text-wt-text";
export const SECTION_DESCRIPTION_CLASS =
  "mt-0.5 text-sm text-wt-text-muted";

/** Primary content card used on tabbed pages (Leave, Timelog, etc.). */
export const CONTENT_CARD_CLASS = cn(
  "wt-surface-card overflow-hidden"
);

/** Nested panel inside a content card — clear structure on pitch-black. */
export const INNER_PANEL_CLASS = cn(
  "rounded-xl bg-wt-surface-2 p-4"
);

/** Selected table row — brand-tinted, works in light and dark. */
export const TABLE_ROW_SELECTED_CLASS =
  "bg-wt-brand-soft";

/** Info / notice banner — brand soft, not sky one-off. */
export const INFO_BANNER_CLASS =
  "rounded-xl border border-[color-mix(in_srgb,var(--wt-brand)_22%,transparent)] bg-wt-brand-soft px-3.5 py-2.5 text-sm text-wt-text";

export const INFO_BANNER_TITLE_CLASS = "font-medium text-wt-text";
export const INFO_BANNER_BODY_CLASS = "mt-0.5 text-wt-text-muted";

/** Default max height for scrollable data tables. */
export const DEFAULT_TABLE_MAX_HEIGHT = "max-h-[min(65vh,560px)]";

/** Card shell zones — shared horizontal padding with matched vertical rhythm. */
export const CARD_HEADER_CLASS = "px-4 py-3";
export const CARD_TOOLBAR_CLASS = "px-3 py-2.5";
export const CARD_CONTENT_CLASS = "p-4";
export const CARD_CONTENT_BELOW_TOOLBAR_CLASS = "px-4 pb-4 pt-0";
export const CARD_FOOTER_CLASS = "px-4 py-3";
export const CARD_STACK_CLASS = "space-y-4";
export const CARD_TOOLBAR_INNER_CLASS =
  "flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between";
export const CARD_CONTENT_STACK_CLASS = "space-y-4";

/** Dense management list cards — slightly tighter than page cards, still breathable. */
export const CARD_HEADER_COMPACT_CLASS = "px-4 py-3";
export const CARD_TOOLBAR_COMPACT_CLASS = "px-3 py-2.5";
export const CARD_CONTENT_COMPACT_CLASS = "px-4 pb-4 pt-0";
export const CARD_TOOLBAR_INNER_COMPACT_CLASS =
  "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between";
export const CARD_CONTENT_STACK_COMPACT_CLASS = "space-y-4";
export const CARD_FORM_GRID_CLASS = "grid gap-x-4 gap-y-3.5 sm:grid-cols-2";
export const CARD_FORM_ACTIONS_CLASS = "flex flex-wrap gap-2 pt-4";
export const FORM_FIELD_CLASS = "flex flex-col gap-1.5";
export const FIELD_LABEL_CLASS = "text-sm font-medium leading-none text-wt-text";
/** Shared height/padding for text inputs and selects in forms. */
export const FORM_CONTROL_CLASS = cn(
  "h-[var(--wt-control)] w-full min-w-0 rounded-lg border border-wt-border-md bg-wt-surface-1 px-2.5 py-1 text-sm text-wt-text",
  "transition-[border-color,box-shadow,background-color] duration-[var(--wt-duration)] ease-[var(--wt-ease)]",
  "outline-none placeholder:text-wt-text-faint",
  "focus-visible:border-wt-brand focus-visible:ring-3 focus-visible:ring-[var(--wt-brand-muted)]",
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-wt-surface-3 disabled:text-wt-text-muted"
);
export const FORM_CONTROL_WITH_CHEVRON_CLASS = cn(FORM_CONTROL_CLASS, "pr-10");

/** Toolbar / list filter selects — aligned with SearchInput and wt surfaces. */
export const TOOLBAR_SELECT_TRIGGER_CLASS = cn(
  "h-[var(--wt-control)] w-full min-w-0 rounded-lg border border-wt-border-md bg-wt-surface-1 px-2.5 text-sm font-normal text-wt-text",
  "transition-[background-color,border-color,box-shadow] duration-[var(--wt-duration)] ease-[var(--wt-ease)]",
  "hover:bg-wt-surface-2 focus-visible:border-wt-brand focus-visible:ring-3 focus-visible:ring-[var(--wt-brand-muted)]",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "data-placeholder:text-wt-text-muted"
);

export const TOOLBAR_SELECT_TRIGGER_COMPACT_CLASS = cn(
  TOOLBAR_SELECT_TRIGGER_CLASS,
  "text-sm"
);

/** In-table compact selects (e.g. portal role). */
export const TABLE_INLINE_SELECT_TRIGGER_CLASS = cn(
  TOOLBAR_SELECT_TRIGGER_COMPACT_CLASS,
  // This class lands on the trigger's outer wrapper, not the inner <input>; the input
  // keeps its own px-3.5 from FORM_CONTROL_CLASS unless zeroed here, which otherwise
  // stacks on top of this px-2.5 and doubles the left inset.
  "h-9 min-h-9 px-2.5 text-xs shadow-none hover:bg-wt-surface-2/80 [&>input]:pl-0"
);

export const DETAIL_LABEL_CELL_CLASS =
  "w-[34%] min-w-[9.5rem] whitespace-nowrap align-top px-3 py-2 text-sm text-wt-text-muted";
export const DETAIL_VALUE_CELL_CLASS =
  "align-top px-3 py-2 text-sm text-wt-text";

/** Inline text links — brand-colored, never indigo/blue one-offs. */
export const LINK_CLASS =
  "font-medium text-wt-brand underline-offset-2 transition-colors hover:underline hover:text-wt-brand-hover";

/** Brand focus ring for native inputs/selects that bypass shared Field wrappers. */
export const BRAND_FOCUS_RING_CLASS =
  "outline-none focus:border-wt-brand focus:ring-2 focus:ring-[color-mix(in_srgb,var(--wt-brand)_25%,transparent)]";

/** Native <select> / one-off controls — matches FORM_CONTROL look. */
export const NATIVE_CONTROL_CLASS = cn(
  "h-[var(--wt-control)] w-full min-w-0 rounded-lg border border-wt-border-md bg-wt-surface-1 px-2.5 text-sm text-wt-text",
  "transition-[border-color,box-shadow,background-color] duration-[var(--wt-duration)] ease-[var(--wt-ease)]",
  BRAND_FOCUS_RING_CLASS,
  "disabled:cursor-not-allowed disabled:opacity-50"
);

/** Dialog / modal shell — shared by WtFormDialog and hand-rolled overlays. */
export const MODAL_OVERLAY_CLASS = cn(
  // Scroll the overlay itself so tall dialogs are never clipped at the top.
  // `wt-modal-overlay` adds env(safe-area-inset-*) padding on notched devices.
  "wt-modal-overlay fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto overscroll-contain",
  "bg-slate-950/40 p-4 dark:bg-black/60"
);
export const MODAL_PANEL_CLASS = cn(
  // my-auto centers when short; min-h-0 + overflow-hidden lets the body scroll when tall.
  // max-w-lg by default: a dialog that names no width used to stretch edge to edge. Pass your own max-w-* to change it.
  "wt-modal-panel relative my-auto flex max-h-[min(90dvh,880px)] w-full max-w-lg min-h-0 flex-col overflow-hidden",
  "rounded-3xl border border-wt-border bg-wt-surface-1 shadow-xl"
);
export const MODAL_HEADER_CLASS =
  "shrink-0 border-b border-wt-border px-5 py-3.5";
// `relative` makes the body the containing block for absolute-positioned
// dropdowns portaled into it; overflow clips them above the footer.
export const MODAL_BODY_CLASS =
  "relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 py-4";
export const MODAL_FOOTER_CLASS =
  "relative z-10 flex shrink-0 flex-wrap justify-end gap-2 border-t border-wt-border bg-wt-surface-1 px-5 py-3";

/** Filter / toolbar strip inside a content card. */
export const FILTER_BAR_CLASS = cn(
  "wt-filter-bar"
);
