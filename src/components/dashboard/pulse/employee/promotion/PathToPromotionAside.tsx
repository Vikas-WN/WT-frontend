"use client";

import { TrendingUp } from "lucide-react";

import { PathToPromotionPanel } from "@/components/dashboard/pulse/employee/promotion/PathToPromotionPanel";
import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";

/** The right-hand column of My review on every desktop width (lg and up): the next band's KPIs stay beside the form, scrolling on their own. */
export function PathToPromotionAside() {
  return (
    <aside
      aria-label={COPY.title}
      className="sticky top-4 hidden max-h-[calc(100dvh-6rem)] min-w-0 flex-col overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1 lg:flex"
    >
      <header className="flex items-center gap-3 border-b border-wt-border px-4 py-3">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--wt-brand)] text-[var(--wt-brand-text)]">
          <TrendingUp className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-wt-text">{COPY.title}</span>
          <span className="block text-xs text-wt-text-muted">{COPY.hint}</span>
        </span>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        <PathToPromotionPanel />
      </div>
    </aside>
  );
}
