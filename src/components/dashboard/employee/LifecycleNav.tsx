import Link from "next/link";

import { LIFECYCLE_COPY as COPY, LIFECYCLE_STAGES, type LifecycleStage } from "@/constants/onboarding";
import { cn } from "@/lib/utils";

/** The screens from joining to leaving, with the current one marked. */
export function LifecycleNav({ current }: { current: LifecycleStage }) {
  return (
    <nav aria-label={COPY.label} className="overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1 text-sm">
        {LIFECYCLE_STAGES.map(({ id, label, href }, index) => (
          <li key={id} className="flex items-center gap-1">
            {index ? <span aria-hidden className="h-px w-3 bg-wt-border-md" /> : null}
            {href && id !== current ? (
              <Link href={href} className="rounded-md px-2 py-1 text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text">{label}</Link>
            ) : (
              <span aria-current={id === current ? "page" : undefined} title={href ? undefined : COPY.soon} className={cn("rounded-md px-2 py-1", id === current ? "bg-wt-brand-soft font-medium text-wt-brand" : "text-wt-text-faint")}>
                {label}
                {href ? null : <span className="sr-only"> ({COPY.soon})</span>}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
