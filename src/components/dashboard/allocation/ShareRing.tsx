import { cn } from "@/lib/utils";

/** How much of a person's time: a small ring with the number beside it. */
export function ShareRing({ percent, className }: { percent: number | null; className?: string }) {
  if (percent === null) return <span className={cn("text-sm text-wt-text-muted", className)}>—</span>;
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-medium tabular-nums text-wt-text", className)}>
      <svg viewBox="0 0 20 20" className="size-5 -rotate-90" aria-hidden>
        <circle cx="10" cy="10" r="8" fill="none" strokeWidth="3" className="stroke-wt-surface-3" />
        <circle cx="10" cy="10" r="8" fill="none" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.min(100, percent)} 100`} className="wt-alloc-ring stroke-[var(--wt-brand)]" />
      </svg>
      {percent}%
    </span>
  );
}
