import { cn } from "@/lib/utils";
import { UI_COPY } from "@/constants/uiCopy";

/** The star after the label of a field that must be filled in. Use this one everywhere, so `RequiredHint` can find it. */
export function RequiredMark() {
  return (
    <span data-required-mark className="font-semibold text-destructive" aria-hidden>
      *
    </span>
  );
}

/** Says what the star means. It shows itself only while a star is on the page. */
export function RequiredHint({ className }: { className?: string }) {
  return (
    <p className={cn("hidden items-center gap-1 text-xs text-wt-text-muted [body:has([data-required-mark])_&]:flex", className)}>
      <span className="font-semibold text-destructive" aria-hidden>
        *
      </span>
      {UI_COPY.requiredField}
    </p>
  );
}
