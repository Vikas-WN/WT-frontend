import { Lock } from "lucide-react";

/** A field the viewer can read here but not change. */
export function LockedField({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 text-sm">
      <p className="font-medium text-wt-text">{label}</p>
      <p className="flex min-h-[var(--wt-control)] items-center gap-2 text-wt-text">
        <Lock role="img" aria-label="View only" className="size-3.5 shrink-0 text-wt-text-faint" />
        <span className="min-w-0 break-words">{value.trim() || "—"}</span>
      </p>
      {hint ? <p className="text-xs text-wt-text-muted">{hint}</p> : null}
    </div>
  );
}
