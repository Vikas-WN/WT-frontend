/** "18 of 24": how many of the people it was sent to have read or answered it. */
export function ReachMeter({ done, total, label }: { done: number; total: number; label: string }) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-1 w-16 overflow-hidden rounded-full bg-wt-surface-3">
        <div className="h-full bg-wt-brand" style={{ width: `${percent}%` }} />
      </div>
      <span className="whitespace-nowrap text-xs tabular-nums text-wt-text-muted">{done} of {total}</span>
    </div>
  );
}
