import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { UTILIZATION_BANDS as BANDS, UTILIZATION_COPY as COPY, UTILIZATION_LEVEL_STYLE as STYLE } from "@/constants/utilizationHeatmap";
import { cn } from "@/lib/utils";
import type { Thresholds } from "@/utils/utilizationDisplay";

type Band = (typeof BANDS)[number];

const rangeOf = (band: Band, { over_above, full_from, partial_from }: Thresholds): string =>
  ({ over: COPY.above(over_above), full: COPY.between(full_from, over_above), partial: COPY.between(partial_from, full_from), bench: COPY.below(partial_from) })[band];

/** How many people are in each band in the focus week. Its swatches, words and ranges are the legend of the grid below. */
export function UtilizationSummary({ counts, weekLabel, thresholds }: { counts: Record<Band, number>; weekLabel: string; thresholds: Thresholds }) {
  return (
    <div>
      <p className="mb-1.5 text-sm text-wt-text-muted">{COPY.figuresFor(weekLabel)}</p>
      <SummaryStrip
        label={COPY.figuresFor(weekLabel)}
        items={BANDS.map((band) => ({
          id: band,
          label: STYLE[band].label,
          value: counts[band],
          hint: <span className="inline-flex items-center gap-1.5"><span className={cn("size-3 rounded-xs outline outline-1 outline-wt-border-md", STYLE[band].cell)} aria-hidden />{rangeOf(band, thresholds)}</span>,
        }))}
      />
    </div>
  );
}
