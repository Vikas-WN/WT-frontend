import { SummaryStrip, type SummaryItem } from "@/components/dashboard/ui/SummaryStrip";
import { ANALYTICS_COPY as COPY, WEEKDAYS } from "@/constants/homeAnalytics";
import { hoursFigure } from "@/constants/homeInsights";
import type { TimeCharts } from "@/hooks/analytics/useTimeCharts";

/** The figures of what is picked, so they move with the charts. */
export function TimeFigures({ totals, weeks, isTeam }: { totals: TimeCharts["totals"]; weeks: number; isTeam: boolean }) {
  const { hours, change, days, people, project, busiest } = totals;
  const items: SummaryItem[] = [{ id: "hours", label: COPY.hours, value: hoursFigure(hours), hint: change === null ? undefined : COPY.change(change, weeks) }];
  if (isTeam) {
    items.push(
      { id: "people", label: COPY.people, value: people, hint: COPY.peopleOf(totals.everyone) },
      { id: "average", label: COPY.perPerson, value: hoursFigure(people && totals.weeks ? hours / people / totals.weeks : 0), hint: COPY.perPersonHint }
    );
  } else {
    items.push(
      { id: "average", label: COPY.perDay, value: hoursFigure(days ? hours / days : 0), hint: COPY.perDayHint(days) },
      { id: "project", label: COPY.topProject, value: project ? `${project.share}%` : COPY.unknown, hint: project?.value }
    );
  }
  items.push(
    { id: "busiest", label: COPY.busiest, value: busiest ? WEEKDAYS[Number(busiest.value)] : COPY.unknown, hint: busiest ? COPY.busiestHint(isTeam && people ? busiest.average / people : busiest.average) : undefined },
    { id: "waiting", label: COPY.waiting, value: hoursFigure(totals.waiting) }
  );
  return <SummaryStrip label={COPY.figures} items={items} />;
}
