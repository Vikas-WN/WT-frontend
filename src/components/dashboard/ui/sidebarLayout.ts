/** Class names shared by the parts of the application shell. Sizes and colours are tokens (src/styles/tokens.css). */

/** Dim layer behind the off-canvas navigation on small screens. */
export const SIDEBAR_BACKDROP_CLASS = "fixed inset-0 z-30 bg-slate-950/40 transition-opacity duration-[var(--wt-duration)] lg:hidden dark:bg-black/60";

/** Every icon-only control in the header. */
export const HEADER_ICON_BUTTON_CLASS =
  "relative flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-wt-text-muted transition-[color,background-color,scale] hover:bg-wt-surface-3 hover:text-wt-text active:scale-95 aria-expanded:bg-wt-surface-3 aria-expanded:text-wt-text pointer-coarse:h-11 pointer-coarse:min-w-11";

export const DASHBOARD_HEADER_CLASS =
  "wt-app-header wt-header-row z-20 gap-1 px-2 sm:gap-3 sm:pr-[var(--wt-page-pad)] sm:pl-4";

/** One navigation row: 32px with a mouse, 44px with a finger. */
export const SIDEBAR_ROW_CLASS =
  "flex h-8 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium transition-colors pointer-coarse:h-11";
export const SIDEBAR_ROW_IDLE_CLASS =
  "text-[var(--wt-sidebar-text-muted)] hover:bg-[var(--wt-sidebar-hover-bg)] hover:text-[var(--wt-sidebar-text)]";
export const SIDEBAR_ROW_ACTIVE_CLASS = "bg-[var(--wt-sidebar-active-bg)] text-[var(--wt-sidebar-active-text)]";
