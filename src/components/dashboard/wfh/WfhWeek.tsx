"use client";

import { DAY_KIND } from "@/constants/dayKinds";
import { WFH_COPY as COPY } from "@/constants/wfhRequest";
import { useNonOptionalHolidayDates } from "@/hooks/leave/useNonOptionalHolidayDates";
import { cn } from "@/lib/utils";
import { parseApiDate } from "@/utils/apiDate";
import { isoOf, weekOf } from "@/utils/requests/dayStrip";

/** The working week around the chosen day, with that day at home and any holiday marked. */
export function WfhWeek({ date, halfDay }: { date: string; halfDay: boolean }) {
  const holidays = useNonOptionalHolidayDates();
  const chosen = parseApiDate(date);
  if (!chosen) return <p className="text-sm text-wt-text-muted">{COPY.weekEmpty}</p>;
  const week = weekOf(chosen).filter((day) => (day.getDay() !== 0 && day.getDay() !== 6) || isoOf(day) === isoOf(chosen));
  return (
    <ul className="divide-y divide-wt-border">
      {week.map((day) => {
        const home = isoOf(day) === isoOf(chosen);
        return (
          <li key={isoOf(day)} className={cn("flex min-h-8 items-center justify-between gap-3 text-sm", home ? "font-medium text-wt-text" : "text-wt-text-muted")}>
            <span className="tabular-nums">{day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
            <span className="flex gap-1.5 text-xs">
              {holidays.has(isoOf(day)) ? <span className={cn("rounded-sm px-1.5 py-0.5", DAY_KIND.holiday.chip)}>{COPY.weekHoliday}</span> : null}
              {home ? <span className="rounded-sm bg-wt-brand-soft px-1.5 py-0.5 text-wt-brand">{halfDay ? `${COPY.weekHome}, ${COPY.weekHalf.toLowerCase()}` : COPY.weekHome}</span> : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
