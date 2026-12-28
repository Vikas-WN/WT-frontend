"use client";

import { useState } from "react";

import { CardBody, HomeCard } from "@/components/dashboard/home/HomeCard";
import { WeekDayColumn } from "@/components/dashboard/home/week/WeekDayColumn";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { HOME_WEEK_COPY as COPY, hoursFigure } from "@/constants/homeInsights";
import type { HomeWeek, useHomeWeek } from "@/hooks/dashboard/useHomeWeek";
import { cn } from "@/lib/utils";
import { formatShortRange } from "@/utils/shortDateRange";
import { FULL_DAY_HOURS } from "@/utils/timelog/weekProgress";

function Key({ className, label }: { className: string; label: string }) {
  return <li className="flex items-center gap-1.5"><span className={cn("size-2 rounded-xs", className)} aria-hidden />{label}</li>;
}

function Week({ week: { days, totals } }: { week: HomeWeek }) {
  const scale = Math.max(FULL_DAY_HOURS, ...days.map((day) => day.approvedHours + day.pendingHours + day.draftHours));
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-wt-text-muted">
        <p className="flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold text-wt-text">{hoursFigure(totals.submitted)}</span>
          {totals.usual > 0 ? COPY.of(totals.usual) : COPY.submittedOnly}
        </p>
        {totals.drafts > 0 ? (
          <ul aria-label={COPY.legend} className="flex gap-4 text-xs">
            <Key className="bg-wt-brand" label={COPY.submitted} />
            <Key className="bg-wt-warning-solid" label={COPY.draft} />
          </ul>
        ) : totals.usual > 0 && totals.submitted >= totals.usual ? <p className="font-medium text-wt-success">{ADD_TIME_COPY.week.complete}</p> : null}
      </div>
      <div role="group" aria-label={COPY.days} className="mt-2 grid grid-cols-7 gap-1">
        {days.map((day) => <WeekDayColumn key={day.dateKey} day={day} scale={scale} />)}
      </div>
    </>
  );
}

const WEEKS = [
  { value: "current", label: COPY.thisWeek },
  { value: "previous", label: COPY.lastWeek },
] as const;

/** My week day by day, and the one before. Each day so far opens in Time logs. */
export function WeekCard({ query }: { query: ReturnType<typeof useHomeWeek>["week"] }) {
  // UI state: which of the two weeks is shown.
  const [which, setWhich] = useState<string>("current");
  const shown = query.data?.[which === "previous" ? "previous" : "current"];
  return (
    <HomeCard title={COPY.title} note={shown ? formatShortRange(shown.days[0].date, shown.days[6].date) : undefined} headerRight={<SegmentedTabs label={COPY.which} value={which} onChange={setWhich} options={WEEKS} />}>
      <CardBody query={query} rows={4}>{() => (shown ? <Week week={shown} /> : null)}</CardBody>
    </HomeCard>
  );
}
