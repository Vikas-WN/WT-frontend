import { AllocationRowActions } from "@/components/dashboard/allocation/AllocationRowActions";
import { AllocationTimeline } from "@/components/dashboard/allocation/AllocationTimeline";
import { ShareRing } from "@/components/dashboard/allocation/ShareRing";
import type { AllocationItem } from "@/types/allocationView";
import { cn } from "@/lib/utils";

/** One allocation inside a person's panel. The one that was clicked is marked. */
export function PersonAllocationItem({ item, highlighted, busy, onDeallocate }: { item: AllocationItem; highlighted: boolean; busy: boolean; onDeallocate: () => void }) {
  return (
    <li aria-current={highlighted || undefined} className={cn("space-y-3 rounded-xl border p-4", highlighted ? "border-[color-mix(in_srgb,var(--wt-brand)_45%,transparent)] bg-[color-mix(in_srgb,var(--wt-brand)_5%,transparent)]" : "border-wt-border")}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-wt-text">{item.project}</p>
          <p className="mt-0.5 text-xs text-wt-text-muted">{[item.role, item.type, item.billing].filter(Boolean).join(" · ")}</p>
        </div>
        <ShareRing percent={item.percent} />
        {item.editable && item.timeline.tone !== "quiet" ? <AllocationRowActions item={item} busy={busy} onDeallocate={onDeallocate} /> : null}
      </div>
      <AllocationTimeline start={item.start} end={item.end} timeline={item.timeline} />
    </li>
  );
}
