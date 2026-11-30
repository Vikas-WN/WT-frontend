"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ExplainedRatingRow, explainedRowDomId } from "@/components/dashboard/pulse/ExplainedRatingRow";
import type { ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { isExplained } from "@/utils/pulseChecklist";
import { GroupedFocus, type FocusGroup } from "@/components/dashboard/pulse/shared/GroupedFocus";
import type { WebknotValueItem } from "@/types/kpi";

const OTHER_THEME = "Other";

/** A Webknot value's theme (Extreme Ownership, Radical Honesty, …) is held in its `evaluation_criteria`, so that is
 *  what the values are grouped by: one group per theme, in first-appearance order. */
function themeOf(value: WebknotValueItem): string {
  return value.evaluation_criteria?.trim() || OTHER_THEME;
}

function buildGroups(rows: WebknotValueItem[]): FocusGroup<WebknotValueItem>[] {
  const groups = new Map<string, FocusGroup<WebknotValueItem>>();
  const items = new Map<string, WebknotValueItem[]>();
  for (const row of rows) {
    const title = themeOf(row);
    const key = title.toLowerCase();
    if (!groups.has(key)) {
      const list: WebknotValueItem[] = [];
      items.set(key, list);
      groups.set(key, { key, title, items: list });
    }
    items.get(key)?.push(row);
  }
  return Array.from(groups.values());
}

/** Step 3: Webknot values, theme by theme and one value at a time. Each needs a level and a short real example. */
export function ValuesStep({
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
  if (ctx.valueRows.length === 0) {
    return <EmptyState title="No Webknot values yet" description="Nothing to rate here right now." />;
  }
  const groups = buildGroups(ctx.valueRows);
  const grouped = groups.length > 1;
  const entryOf = (id: number) => api.form.value_ratings.find((r) => r.value_id === id);
  return (
    <GroupedFocus
      target={target}
      groups={groups}
      keyOf={(value) => value.id}
      isDone={(value) => {
        const entry = entryOf(value.id);
        return isExplained(entry?.rating, entry?.comment);
      }}
      label="Value"
      beforeFirst={{ label: "KPIs", onClick: onBack }}
      afterLast={{ label: "Review & submit", onClick: onNext }}
      render={(value) => {
        const entry = entryOf(value.id);
        return (
          <ExplainedRatingRow
            domId={explainedRowDomId("value", value.id)}
            title={value.title}
            // The theme is already the group title when grouped, so only show it as detail when it is not.
            detail={grouped ? null : value.evaluation_criteria}
            meta="Rate yourself and give a real example. Both are required."
            rating={entry?.rating || null}
            comment={entry?.comment ?? ""}
            onRating={(rating) => api.actions.setValue(value.id, { rating })}
            onComment={(comment) => api.actions.setValue(value.id, { comment })}
          />
        );
      }}
    />
  );
}
