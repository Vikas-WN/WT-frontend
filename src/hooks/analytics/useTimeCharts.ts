"use client";

import { useMemo } from "react";

import { ANALYTICS_COPY as COPY, ANALYTICS_HEAT_ROWS, ANALYTICS_SERIES_MAX, TIME_STATUS_LABELS, WEEKDAYS } from "@/constants/homeAnalytics";
import { hoursFigure } from "@/constants/homeInsights";
import type { ChartFilters } from "@/hooks/analytics/useChartFilters";
import type { TimeFact, TimeFacts } from "@/hooks/analytics/useTimeFacts";
import { changePercent, groupFacts, matching, rank, sumOf } from "@/utils/analytics/crossFilter";
import { dateOf, lastWeeks, shortDay, weekRange } from "@/utils/analytics/analyticsWeeks";
import { formatApiDate as isoDate, weekDaysMonSun } from "@/utils/timelog/weekDates";

const OTHER = "\u0000other";
const hoursOf = (fact: TimeFact) => fact.hours;
const total = (facts: readonly TimeFact[]) => sumOf(facts, hoursOf);

/** The words for a value of a dimension. */
export function timeNameOf(people: Record<string, string>) {
  return (dimension: string, value: string): string => {
    switch (dimension) {
      case "week": return weekRange(value);
      case "day": return shortDay(value);
      case "weekday": return WEEKDAYS[Number(value)];
      case "status": return TIME_STATUS_LABELS[value] ?? value;
      case "person": return people[value] ?? value;
      default: return value;
    }
  };
}

/** Everything the time charts draw, for what is picked. Mine is split by project, a team's by status. */
export function useTimeCharts({ data, filters: { filters }, today, weeks, isTeam }: { data: TimeFacts; filters: ChartFilters; today: Date; weeks: number; isTeam: boolean }) {
  return useMemo(() => {
    const { facts, before, people } = data;
    const nameOf = timeNameOf(people);
    const mondays = lastWeeks(today, weeks);
    const picked = matching(facts, filters);

    // Series are chosen over the whole period, so a colour keeps its meaning while filters change.
    const seriesBy = isTeam ? "status" : "project";
    const names = isTeam ? Object.keys(TIME_STATUS_LABELS) : rank(facts, "project", hoursOf).map(({ value }) => value);
    const main = names.slice(0, ANALYTICS_SERIES_MAX);
    const hasOther = names.length > main.length;
    const series = [...main.map((id) => ({ id, label: nameOf(seriesBy, id) })), ...(hasOther ? [{ id: OTHER, label: COPY.other }] : [])];
    // Own dimensions stay unfiltered: the other weeks remain to compare with.
    const byWeek = groupFacts(matching(facts, filters, ["week", "day"]), "week");
    const columns = mondays.map((id) => {
      const week = byWeek.get(id) ?? [];
      const values = series.map(({ id: name }) => total(week.filter(({ dims }) => (name === OTHER ? !main.includes(dims[seriesBy]) : dims[seriesBy] === name))));
      const parts = series.map(({ label }, index) => (values[index] > 0 ? `${label} ${hoursFigure(values[index])}` : "")).filter(Boolean);
      return { id, label: shortDay(id), total: hoursFigure(total(week)), detail: `${weekRange(id)}: ${hoursFigure(total(week))}${parts.length > 1 ? ` (${parts.join(", ")})` : ""}`, values };
    });

    const bars = (dimension: string) => {
      const ranked = rank(matching(facts, filters, [dimension]), dimension, hoursOf);
      const most = ranked[0]?.total ?? 1;
      return ranked.map(({ value, total: hours, share }) => ({ id: value, label: nameOf(dimension, value), value: COPY.share(hours, share), percent: (hours / most) * 100 }));
    };

    const todayKey = isoDate(today);
    const own = groupFacts(matching(facts, filters, isTeam ? ["person", "week", "day"] : ["day", "week", "weekday"]), isTeam ? "person" : "day");
    const heat = isTeam
      ? {
          columns: mondays.map((id) => ({ id, label: shortDay(id) })),
          rows: rank([...own.values()].flat(), "person", hoursOf).slice(0, ANALYTICS_HEAT_ROWS).map(({ value, total: hours }) => {
            const weeksOf = groupFacts(own.get(value) ?? [], "week");
            return { id: value, label: nameOf("person", value), end: hoursFigure(hours), cells: mondays.map((week) => ({ value: total(weeksOf.get(week) ?? []), detail: `${nameOf("person", value)}, ${weekRange(week)}: ${hoursFigure(total(weeksOf.get(week) ?? []))}` })) };
          }),
        }
      : {
          columns: WEEKDAYS.map((name, index) => ({ id: String(index), label: name.slice(0, 2) })),
          rows: mondays.map((week) => {
            const days = weekDaysMonSun(dateOf(week)).map((date) => isoDate(date));
            const hours = days.map((day) => total(own.get(day) ?? []));
            return { id: week, label: weekRange(week), end: hoursFigure(hours.reduce((sum, value) => sum + value, 0)), cells: days.map((day, index) => (day > todayKey ? null : { value: hours[index], detail: `${WEEKDAYS[index]} ${shortDay(day)}: ${hoursFigure(hours[index])}` })) };
          }),
        };
    const largest = Math.max(0, ...heat.rows.flatMap(({ cells }) => cells.map((cell) => cell?.value ?? 0)));

    // A single week or day has no "same time before".
    const comparable = before && !filters.week && !filters.day;
    const weekdays = rank(picked, "weekday", hoursOf).map(({ value, total: hours }) => ({ value, average: hours / new Set(picked.filter(({ dims }) => dims.weekday === value).map(({ dims }) => dims.day)).size }));
    return {
      nameOf, series, columns, bars, heat, largest,
      canPickSeries: (id: string) => id !== OTHER,
      seriesBy,
      picked: [...picked].sort((a, b) => b.dims.day.localeCompare(a.dims.day) || b.hours - a.hours),
      totals: {
        hours: total(picked),
        change: comparable ? changePercent(total(picked), total(matching(before, filters))) : null,
        days: new Set(picked.map(({ dims }) => dims.day)).size,
        weeks: new Set(picked.map(({ dims }) => dims.week)).size,
        people: new Set(picked.map(({ dims }) => dims.person)).size,
        everyone: Object.keys(people).length,
        waiting: total(picked.filter(({ dims }) => dims.status === "SUBMITTED")),
        project: rank(picked, "project", hoursOf)[0],
        busiest: weekdays.sort((a, b) => b.average - a.average)[0],
      },
    };
  }, [data, filters, today, weeks, isTeam]);
}
export type TimeCharts = ReturnType<typeof useTimeCharts>;
