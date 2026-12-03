"use client";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ExplainedRatingRow, explainedRowDomId } from "@/components/dashboard/pulse/ExplainedRatingRow";
import type { ReviewContext } from "@/components/dashboard/pulse/employee/review/reviewModel";
import type { ReviewFormApi } from "@/components/dashboard/pulse/employee/review/useReviewForm";
import { ThemeCards } from "@/components/dashboard/pulse/shared/ThemeCards";
import { groupValuesIntoThemes, isThemeExplained, themeAnswer } from "@/utils/valueThemes";

/** Step 3: Webknot values, one card per theme (Extreme Ownership, Radical Honesty, ...). A theme has ONE rating and
 *  ONE reason, which is saved onto every value in it; the screen lists those values so people know what they are rating. */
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
  /** Open on the theme holding this value (from "What's left"). */
  target?: { key: number; nonce: number } | null;
}) {
  if (ctx.valueRows.length === 0) {
    return <EmptyState title="No Webknot values yet" description="Nothing to rate here right now." />;
  }
  const entries = api.form.value_ratings;
  return (
    <ThemeCards
      target={target}
      themes={groupValuesIntoThemes(ctx.valueRows)}
      // The first value's id stands for the theme, matching the "What's left" item.
      keyOf={(theme) => theme.id}
      titleOf={(theme) => theme.title}
      domIdOf={(theme) => explainedRowDomId("value", theme.id)}
      isDone={(theme) => isThemeExplained(theme, entries)}
      beforeFirst={{ label: "KPIs", onClick: onBack }}
      afterLast={{ label: "Read through & submit", onClick: onNext }}
      render={(theme) => {
        const answer = themeAnswer(theme, entries);
        const ids = theme.values.map((value) => value.id);
        return (
          <ExplainedRatingRow
            domId={explainedRowDomId("value", theme.id)}
            title={theme.title}
            meta={`One rating for all ${theme.values.length} ${theme.values.length === 1 ? "value" : "values"} below. Except at Meets Expectations, add an example.`}
            rating={answer.rating}
            comment={answer.comment}
            onRating={(rating) => api.actions.setValueTheme(ids, { rating })}
            onComment={(comment) => api.actions.setValueTheme(ids, { comment })}
          >
            <ul className="mb-3 space-y-1.5 rounded-xl bg-wt-surface-2/60 px-4 py-3" aria-label={`Values in ${theme.title}`}>
              {theme.values.map((value) => (
                <li key={value.id} className="flex gap-2 text-sm text-wt-text">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--wt-brand)]" />
                  {value.title}
                </li>
              ))}
            </ul>
          </ExplainedRatingRow>
        );
      }}
    />
  );
}
