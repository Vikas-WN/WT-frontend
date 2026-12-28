"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { BandJourney } from "@/components/dashboard/pulse/employee/promotion/BandJourney";
import { DesignationKpiCard } from "@/components/dashboard/pulse/employee/promotion/DesignationKpiCard";
import { Button } from "@/components/ui/button";
import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";
import { useNextBandKpis } from "@/hooks/career/useNextBandKpis";

/** Pulse tab: the KPIs of the employee's next band, so they know what to work towards for a promotion. */
export function PathToPromotionPanel() {
  const { data, isLoading, isError, refetch } = useNextBandKpis();

  if (isLoading) return <TableRowsSkeleton rows={5} columns={1} />;

  if (isError || !data) {
    return (
      <EmptyState
        title={COPY.errorTitle}
        description={COPY.errorDescription}
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            {COPY.retry}
          </Button>
        }
      />
    );
  }

  if (data.next_band_designations.length === 0) {
    // Nothing to measure against yet (top band, or no KPIs defined for the next one): still show where the person
    // stands, so Path to Promotion is never just an empty box.
    return (
      <div className="space-y-4">
        <BandJourney data={data} />
        <div className="border-t border-wt-border pt-3 text-sm">
          <p className="font-semibold text-wt-text">{COPY.emptyTitle}</p>
          <p className="mt-0.5 text-wt-text-muted [overflow-wrap:anywhere]">{data.message ?? COPY.emptyFallback}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BandJourney data={data} />
      <p className="max-w-[84ch] text-sm text-wt-text-muted">{COPY.intro}</p>
      <div className="space-y-4">
        {data.next_band_designations.map((group) => (
          <DesignationKpiCard key={group.designation} group={group} />
        ))}
      </div>
    </div>
  );
}
