"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ExplainedRatingRow, explainedRowDomId } from "@/components/dashboard/pulse/ExplainedRatingRow";
import { parameterCommentOf, type ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { ROWS_PANE_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { ParameterScreens, type ParameterGroup } from "@/components/dashboard/pulse/shared/ParameterScreens";
import { ParameterCommentField } from "@/components/dashboard/pulse/shared/ParameterCommentField";
import { formatWeight, groupKpisByParameter, hasKpiParameters } from "@/utils/kpiParameters";
import { isSelfExplained } from "@/utils/pulseChecklist";
import type { KpiDefinitionItem } from "@/types/kpi";

/** KPIs roll up to parameters (Technical Excellence, ...): one screen per parameter. KPIs defined without any
 *  parameter stay together on a single screen. */
function buildGroups(rows: KpiDefinitionItem[]): ParameterGroup<KpiDefinitionItem>[] {
  if (!hasKpiParameters(rows)) return [{ key: "_all", title: "KPIs", units: rows }];
  return groupKpisByParameter(rows).map((g) => ({
    key: g.parameter ?? "_none",
    title: g.parameter ?? "Other",
    note: `Weight ${formatWeight(g.weight)}`,
    units: g.items,
  }));
}

/** Step 2: one parameter per screen, with all of its KPIs on it (each with its own level and, from Meets up, reason).
 *  Bands don't map KPI to KPI, so the next band is shown as a whole in Path to Promotion, above the review. */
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
  /** Open on the parameter holding this KPI (from "What's left"). */
  target?: { key: number; nonce: number } | null;
}) {
  const entryOf = (id: number) => api.form.kpi_ratings.find((r) => r.kpi_id === id);
  // A KPI counts once it has a level and, except at Meets Expectations, a long-enough reason.
  const isDone = (id: number) => {
    const entry = entryOf(id);
    return isSelfExplained(entry?.rating, entry?.comment);
  };

  if (ctx.kpiRows.length === 0) {
    return <EmptyState title="No KPIs defined yet" description="HR hasn't defined KPIs for your band and department yet." />;
  }

  const withParameters = hasKpiParameters(ctx.kpiRows);
  const groups = buildGroups(ctx.kpiRows);

  return (
    <ParameterScreens
      target={target}
      groups={groups}
      keyOf={(kpi) => kpi.id}
      isDone={(kpi) => isDone(kpi.id)}
      label="KPI"
      beforeFirst={{ label: "Work & wins", onClick: onBack }}
      afterLast={{ label: "Webknot values", onClick: onNext }}
      render={(group) => (
        <div className={ROWS_PANE_CLASS}>
        {group.units.map((kpi) => {
          const entry = entryOf(kpi.id);
          return (
            <ExplainedRatingRow
              key={kpi.id}
              domId={explainedRowDomId("kpi", kpi.id)}
              title={kpi.kpi_name}
              detail={kpi.evaluation_criteria}
              meta={withParameters ? null : `Weight ${formatWeight(kpi.weightage)}`}
              rating={entry?.rating ?? null}
              lastRating={ctx.lastMonth?.get(kpi.id)}
              comment={entry?.comment ?? ""}
              onRating={(rating) => api.actions.setKpi(kpi.id, { rating })}
              onComment={(comment) => api.actions.setKpi(kpi.id, { comment })}
            />
          );
        })}
        {/* One overall comment per parameter, after its KPIs (KPIs without a parameter have none). */}
        {withParameters && group.units[0]?.parameter ? (
          <ParameterCommentField
            key={`parameter:${group.title}`}
            parameter={group.title}
            value={parameterCommentOf(api.form, group.title)}
            onChange={(comment) => api.actions.setParameterComment(group.title, comment)}
          />
        ) : null}
        </div>
      )}
    />
  );
}
