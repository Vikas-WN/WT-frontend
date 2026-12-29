import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** One question and its answer: a title, one line about it, and the chart. */
export function ReportCard({ title, hint, action, className, children }: { title: string; hint?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={cn("min-w-0 rounded-xl border border-wt-border bg-wt-surface-1 p-5", className)}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-wt-text">{title}</h3>
          {hint ? <p className="text-sm text-wt-text-muted">{hint}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
