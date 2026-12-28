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
          "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-wt-surface-2 px-3 py-2.5 text-sm",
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
        "wt-empty-panel flex flex-col items-center justify-center px-6 py-10 text-center",
        className
      )}
      role="status"
    >
      {icon ? <div className="mb-3 text-wt-text-faint [&_svg]:size-6" aria-hidden>{icon}</div> : null}
      <p className="text-base font-semibold text-wt-text">{title}</p>
      {description ? <p className="mt-1 max-w-md text-sm text-wt-text-muted">{description}</p> : null}
      {action ? <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
