import type { ComponentType, ReactNode } from "react";

import { CONTENT_CARD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { cn } from "@/lib/utils";

/**
 * The one card surface. Pass `title` (and optionally `description`, `icon`, `meta`, `actions`) and it draws a consistent
 * header and padded body; with no title it is a bare surface whose children lay themselves out (tables, lists).
 * See docs/UI_FOUNDATION.md.
 */
export function ContentCard({
  children,
  className,
  title,
  description,
  icon: Icon,
  iconClassName,
  meta,
  actions,
  bodyClassName,
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  /** Overrides the icon chip's colours (default: brand). */
  iconClassName?: string;
  /** A short fact beside the title: "3 of 5 chosen", "Optional", a status badge. */
  meta?: ReactNode;
  /** Buttons on the right of the header. */
  actions?: ReactNode;
  bodyClassName?: string;
}) {
  if (title == null) {
    return <section className={cn(CONTENT_CARD_CLASS, "wt-content-panel", className)}>{children}</section>;
  }
  return (
    <section className={cn(CONTENT_CARD_CLASS, "wt-content-panel p-5 sm:p-6", className)}>
      <header className="mb-4 flex items-start gap-3">
        {Icon ? (
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]",
              iconClassName
            )}
          >
            <Icon className="size-4.5" aria-hidden />
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <h3 className="text-base font-semibold text-wt-text">{title}</h3>
            {meta ? <span className="text-xs font-medium tabular-nums text-wt-text-muted">{meta}</span> : null}
          </div>
          {description ? <p className="mt-0.5 text-xs leading-relaxed text-wt-text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
