"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { AnalyticsControls } from "@/components/dashboard/home/analytics/AnalyticsControls";
import { AttentionList } from "@/components/dashboard/home/AttentionList";
import { CelebrationMoment } from "@/components/dashboard/home/celebrations/CelebrationMoment";
import { CardSkeleton } from "@/components/dashboard/home/HomeCard";
import { HomeFigures } from "@/components/dashboard/home/HomeFigures";
import { HomeHeader } from "@/components/dashboard/home/HomeHeader";
import { HomeWidgetGrid } from "@/components/dashboard/home/HomeWidgetGrid";
import { homeWidgets } from "@/components/dashboard/home/homeWidgets";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { SeasonalGreeting } from "@/components/seasonal/SeasonalGreeting";
import { ANALYTICS_COPY, HOME_VIEWS } from "@/constants/homeAnalytics";
import { HOME_HEADER_COPY as COPY } from "@/constants/homeCards";
import { HOME_WIDGET_DEFAULT_SIZES, HOME_WIDGET_IDS, HOME_WIDGET_TITLES, type HomeWidgetId } from "@/constants/homeWidgets";
import { useAnalyticsView } from "@/hooks/analytics/useAnalyticsView";
import { useHomeDashboardLayout } from "@/hooks/dashboard/useHomeDashboardLayout";
import { useHomeData, type HomeData } from "@/hooks/dashboard/useHomeData";
import { daysUntil } from "@/utils/holidayWhen";

const AnalyticsView = dynamic(() => import("@/components/dashboard/home/analytics/AnalyticsView").then((mod) => mod.AnalyticsView), { loading: () => <CardSkeleton /> });

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

/** "Monday 4 January. 3 approvals and 1 other thing are waiting for you." */
function summaryLine({ approvals, attention, daysOff, loading }: HomeData, today: Date): string {
  const waiting = approvals.count ?? 0;
  const parts = [waiting ? COPY.approvals(waiting) : "", attention.length ? COPY.other(attention.length, waiting === 0) : ""].filter(Boolean);
  const next = daysOff.next;
  return [
    `${DATE_FORMAT.format(today)}.`,
    parts.length ? COPY.waiting(parts.join(" and "), waiting + attention.length === 1) : loading || approvals.status === "error" ? "" : COPY.nothing,
    next && daysUntil(next.date, today) === 1 ? COPY.closedTomorrow(next.name) : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The first screen of the day: your figures, what needs you, then your week and the news. Analytics is its second view. */
export function HomePageClient() {
  const today = useMemo(() => new Date(), []);
  const data = useHomeData(today);
  const layout = useHomeDashboardLayout(HOME_WIDGET_IDS, HOME_WIDGET_DEFAULT_SIZES);
  // UI state: whether the cards can be moved, resized and hidden.
  const [editing, setEditing] = useState(false);
  const analytics = useAnalyticsView();
  const showsAnalytics = analytics.view === "analytics";

  const widgets = homeWidgets(data, today);
  const hidden = layout.layout
    .filter(({ id, hidden: isHidden }) => isHidden && widgets[id as HomeWidgetId]?.eligible)
    .map(({ id }) => ({ id, title: HOME_WIDGET_TITLES[id as HomeWidgetId] }));

  return (
    <DashboardPageShell>
      <HomeHeader subtitle={summaryLine(data, today)} editMode={editing && !showsAnalytics} canCustomize={!showsAnalytics} onEditModeChange={setEditing} hiddenWidgets={hidden} onShowWidget={(id) => layout.setHidden(id, false)} onReset={layout.resetLayout} />
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedTabs label={ANALYTICS_COPY.view} value={analytics.view} onChange={analytics.setView} options={HOME_VIEWS} />
        {showsAnalytics ? <AnalyticsControls {...analytics} /> : null}
      </div>
      {showsAnalytics ? (
        <AnalyticsView view={analytics} today={today} />
      ) : (
        <>
          <HomeFigures data={data} today={today} />
          <AttentionList items={data.attention} />
          <HomeWidgetGrid widgets={widgets} layout={layout} editing={editing} />
        </>
      )}
      <SeasonalGreeting />
      <CelebrationMoment entries={data.celebrationEntries} />
    </DashboardPageShell>
  );
}
