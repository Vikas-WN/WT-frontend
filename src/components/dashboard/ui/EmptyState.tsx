import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  className?: string;
  action?: ReactNode;
  /** "panel" (default): a whole section or page has nothing. "inline": one quiet line inside a card that has other
   *  content or a header already ("You're not on a project right now"). See docs/UI_FOUNDATION.md. */
  variant?: "panel" | "inline";
};

export function EmptyState({ title, description, icon, className, action, variant = "panel" }: EmptyStateProps) {
  if (variant === "inline") {
    return (
      <div
        role="status"
        className={cn(
          "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-dashed border-wt-border px-4 py-3 text-sm",
          className
        )}
      >
        {icon ? <span className="shrink-0 text-wt-text-faint [&>svg]:size-4">{icon}</span> : null}
        <p className="min-w-0 flex-1 text-wt-text-muted">
          <span className="font-medium text-wt-text">{title}</span>
          {description ? <span> {description}</span> : null}
        </p>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    );
  }
  return (
    <div
      className={cn(
        "wt-empty-panel relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1 px-6 py-10 text-center dark:border-wt-border-md dark:bg-wt-surface-2",
        className
      )}
      role="status"
    >
      <div className="wt-empty-glow pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--wt-brand)_6%,transparent),transparent_70%)]" />
      <div className="relative">
        {icon ? (
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--wt-brand)_12%,var(--wt-surface-3))] text-[var(--wt-brand)]">
            {icon}
          </div>
        ) : (
          <div
            className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-wt-surface-3 text-wt-text-faint"
            aria-hidden
          >
            <span className="text-lg font-medium opacity-50">—</span>
          </div>
        )}
        <p className="font-[family-name:var(--font-brand)] text-base font-semibold tracking-tight text-wt-text">{title}</p>
        {description ? (
          <p className="mt-2 max-w-md text-sm leading-relaxed text-wt-text-muted">{description}</p>
        ) : null}
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </div>
  );
}
