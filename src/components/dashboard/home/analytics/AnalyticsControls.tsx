import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ANALYTICS_COPY as COPY, ANALYTICS_PERIODS, ANALYTICS_SCOPE_LABELS } from "@/constants/homeAnalytics";
import type { useAnalyticsView } from "@/hooks/analytics/useAnalyticsView";

/** Whose figures, and how far back. */
export function AnalyticsControls({ scope, scopes, weeks, setScope, setWeeks }: ReturnType<typeof useAnalyticsView>) {
  return (
    <>
      <SegmentedTabs label={COPY.scope} value={scope} onChange={setScope} options={scopes.map((value) => ({ value, label: ANALYTICS_SCOPE_LABELS[value] }))} />
      {/* Leave always covers the calendar year. */}
      {scope === "leave" ? null : <SegmentedTabs label={COPY.period} value={String(weeks)} onChange={setWeeks} options={ANALYTICS_PERIODS} className="sm:ml-auto" />}
    </>
  );
}
