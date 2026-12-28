import { CAPACITY_COPY as COPY } from "@/constants/allocationView";
import { cn } from "@/lib/utils";

/** How much of someone's time is on projects, in words and as a bar. More than all of it is named, not only red. */
export function CapacityBar({ used, className }: { used: number; className?: string }) {
  const over = used > 100;
  return (
    <div className={cn("min-w-0", className)}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs tabular-nums">
        <span className="font-medium text-wt-text">{COPY.used(used)}</span>
        <span className={over ? "font-medium text-wt-danger" : "text-wt-text-muted"}>{over ? COPY.over(used - 100) : used === 100 ? COPY.full : COPY.free(100 - used)}</span>
      </p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-wt-surface-3">
        <div className={cn("h-full rounded-full", over ? "bg-wt-danger-solid" : "bg-wt-brand")} style={{ width: `${Math.min(100, Math.max(0, used))}%` }} />
      </div>
    </div>
  );
}
