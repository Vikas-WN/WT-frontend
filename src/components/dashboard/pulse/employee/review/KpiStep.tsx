"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ExplainedRatingRow, explainedRowDomId } from "@/components/dashboard/pulse/ExplainedRatingRow";
import { NextBandNewExpectations, NextBandRowHint } from "@/components/dashboard/pulse/employee/review/NextBandHints";
import type { ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { isExplained } from "@/utils/pulseChecklist";
import { GroupedFocus, type FocusGroup } from "@/components/dashboard/pulse/shared/GroupedFocus";
import { useNextBandKpis } from "@/hooks/career/useNextBandKpis";
import { formatWeight, groupKpisByParameter, hasKpiParameters } from "@/utils/kpiParameters";
import type { KpiDefinitionItem } from "@/types/kpi";
import { flattenNextBand, nextBandMatches, nextBandNewExpectations } from "@/utils/nextBandMatch";

/** KPIs roll up to parameters (Technical Excellence, …): one group per parameter. KPIs defined without any
 *  parameter stay in a single group. */
function buildGroups(rows: KpiDefinitionItem[]): FocusGroup<KpiDefinitionItem>[] {
  if (!hasKpiParameters(rows)) return [{ key: "_all", title: "KPIs", items: rows }];
  return groupKpisByParameter(rows).map((g) => ({
    key: g.parameter ?? "_none",
    title: g.parameter ?? "Other",
    note: `Weight ${formatWeight(g.weight)}`,
    items: g.items,
  }));
}

/** Step 2: one parameter at a time, one KPI at a time, each with a level and a reason. Under it sits what the next band expects for the
 *  same KPI, so people see what the step up asks for as they rate themselves. */
export function KpiStep({
  api,
  ctx,
  onBack,
  onNext,
  target = null,
}: {
  api: ReviewFormApi;
  ctx: ReviewContext;
  onBack: () => void;
  onNext: () => void;
  /** Open on this item (from "What's left"). */
  target?: { key: number; nonce: number } | null;
}) {
  const { data: nextBandData } = useNextBandKpis();
  const nextBandName = nextBandData?.next_band ?? null;
  const nextBandEntries = flattenNextBand(nextBandData?.next_band_designations ?? []);
  const entryOf = (id: number) => api.form.kpi_ratings.find((r) => r.kpi_id === id);
  // A KPI counts once it has both a level and a reason.
  const isDone = (id: number) => {
    const entry = entryOf(id);
    return isExplained(entry?.rating, entry?.comment);
  };

  if (ctx.kpiRows.length === 0) {
    return <EmptyState title="No KPIs defined yet" description="HR hasn't defined KPIs for your band and department yet." />;
  }

  return (
    <GroupedFocus
      target={target}
      groups={buildGroups(ctx.kpiRows)}
      keyOf={(kpi) => kpi.id}
      isDone={(kpi) => isDone(kpi.id)}
      label="KPI"
      beforeFirst={{ label: "Work & wins", onClick: onBack }}
      afterLast={{ label: "Webknot values", onClick: onNext }}
      render={(kpi, { isLastOverall }) => {
        const entry = entryOf(kpi.id);
        return (
          <div className="space-y-3">
            <ExplainedRatingRow
              domId={explainedRowDomId("kpi", kpi.id)}
              title={kpi.kpi_name}
              detail={kpi.evaluation_criteria}
              meta={hasKpiParameters(ctx.kpiRows) ? null : `Weight ${formatWeight(kpi.weightage)}`}
              rating={entry?.rating ?? null}
              comment={entry?.comment ?? ""}
              onRating={(rating) => api.actions.setKpi(kpi.id, { rating })}
              onComment={(comment) => api.actions.setKpi(kpi.id, { comment })}
            />
            {nextBandName ? <NextBandRowHint entries={nextBandMatches(nextBandEntries, kpi.kpi_name)} nextBand={nextBandName} /> : null}
            {isLastOverall && nextBandName ? (
              <NextBandNewExpectations
                entries={nextBandNewExpectations(nextBandEntries, ctx.kpiRows.map((row) => row.kpi_name))}
                nextBand={nextBandName}
              />
            ) : null}
          </div>
        );
      }}
    />
  );
}
