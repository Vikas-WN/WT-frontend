import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** The name of a part of the page, what belongs in it, and on the right what can be done. */
export function PlanHeading({ icon: Icon, title, hint, children }: { icon: LucideIcon; title: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 items-start gap-2.5">
        <Icon aria-hidden className="mt-1 size-5 shrink-0 text-wt-text-muted" />
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-wt-text">{title}</h2>
          <p className="text-sm text-wt-text-muted">{hint}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
