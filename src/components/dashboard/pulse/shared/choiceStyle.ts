import { cn } from "@/lib/utils";

/** Rows of one list or form in a single pane, divided by hairlines. */
export const ROWS_PANE_CLASS = "divide-y divide-wt-border overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1";

/** A multi-line answer field. It grows with what is typed. */
export const ANSWER_FIELD_CLASS =
  "field-sizing-content min-h-20 w-full resize-y rounded-lg border border-wt-border-md bg-wt-surface-1 px-3 py-2 text-sm text-wt-text placeholder:text-wt-text-muted transition-colors focus-visible:border-wt-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand/25 disabled:cursor-not-allowed disabled:bg-wt-surface-2 disabled:text-wt-text-muted";

/** One of a few small choices beside each other (a filter, a parameter). */
export function choiceClass(selected: boolean): string {
  return cn(
    "inline-flex min-h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-wt-brand pointer-coarse:min-h-11",
    selected ? "bg-wt-brand-soft text-wt-brand" : "text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text"
  );
}
