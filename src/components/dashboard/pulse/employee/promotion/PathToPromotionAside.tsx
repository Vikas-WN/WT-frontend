"use client";

import { PathToPromotionPanel } from "@/components/dashboard/pulse/employee/promotion/PathToPromotionPanel";
import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";

/** The right-hand column of My review on every desktop width (lg and up): the next band's KPIs stay beside the form, scrolling on their own. */
export function PathToPromotionAside() {
  return (
    <aside
      aria-label={COPY.title}
      className="sticky top-5 hidden max-h-[calc(100dvh-6rem)] min-w-0 flex-col border-l border-wt-border pl-5 lg:flex"
    >
      <h2 className="text-base font-semibold text-wt-text">{COPY.title}</h2>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
        <PathToPromotionPanel />
      </div>
    </aside>
  );
}
