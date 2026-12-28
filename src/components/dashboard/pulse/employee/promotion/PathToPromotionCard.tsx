"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

import { PathToPromotionPanel } from "@/components/dashboard/pulse/employee/promotion/PathToPromotionPanel";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";
import { useNextBandKpis } from "@/hooks/career/useNextBandKpis";
import { cn } from "@/lib/utils";

/**
 * "Path to promotion" at the top of My review: where you are and what comes next in one line, with the next band's
 * KPIs in a side panel, so they can be read from any step without losing your place.
 */
export function PathToPromotionCard({ className }: { className?: string }) {
  const { data } = useNextBandKpis();
  // UI-only: whether the panel is open.
  const [open, setOpen] = useState(false);
  const bands = data?.current_band && data.next_band ? `${data.current_band} to ${data.next_band}` : null;
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={cn("flex w-full cursor-pointer items-center gap-3 rounded-xl border border-wt-border bg-wt-surface-1 px-4 py-2.5 text-left transition-colors hover:bg-wt-surface-2 focus-visible:outline-2 focus-visible:outline-wt-brand", className)}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-wt-text">{COPY.title}{bands ? <span className="font-normal text-wt-text-muted">, {bands}</span> : null}</span>
          <span className="block text-xs text-wt-text-muted">{COPY.hint}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-wt-text-muted" aria-hidden />
      </button>
      <SidePanel open={open} onClose={() => setOpen(false)} title={COPY.title} description={bands ?? undefined}>
        <PathToPromotionPanel />
      </SidePanel>
    </>
  );
}
