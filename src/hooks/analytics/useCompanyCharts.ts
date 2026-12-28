"use client";

import { useMemo } from "react";

import { COMPANY_COPY as COPY, ANALYTICS_HEAT_ROWS } from "@/constants/homeAnalytics";
import { UTILIZATION_LEVEL_STYLE } from "@/constants/utilizationHeatmap";
import type { ChartFilters } from "@/hooks/analytics/useChartFilters";
import type { CompanyFacts, LoadFact } from "@/hooks/analytics/useCompanyFacts";
import type { UtilizationLevel } from "@/types/utilization";
import { averageOf, groupFacts, matching } from "@/utils/analytics/crossFilter";
import { shortDay, weekRange } from "@/utils/analytics/analyticsWeeks";
import { niceMax } from "@/utils/reports/groupReport";

const LEVELS = Object.keys(UTILIZATION_LEVEL_STYLE) as UtilizationLevel[];
const FULL_WEEK = 100;
const plannedOf = (fact: LoadFact) => fact.planned;
const actualOf = (fact: LoadFact) => fact.actual;
const averages = (facts: readonly LoadFact[]) => ({ planned: averageOf(facts, plannedOf) ?? 0, actual: averageOf(facts, actualOf) });

/** Everything the company charts draw. How loaded someone is counts in one week: the one picked, or this week. */
export function useCompanyCharts({ data, thisWeek, filters: { filters } }: { data: CompanyFacts; thisWeek: string; filters: ChartFilters }) {
  return useMemo(() => {
    const { names, weeks } = data;
    const focus = filters.week ?? thisWeek;
    const levelOf = new Map(data.facts.filter(({ dims }) => dims.week === focus).map(({ dims }) => [dims.person, dims.level]));
    const facts = data.facts.map((fact): LoadFact => ({ ...fact, dims: { ...fact.dims, level: levelOf.get(fact.dims.person) ?? "none" } }));
    const past = ({ dims }: LoadFact) => dims.week < thisWeek;

    const nameOf = (dimension: string, value: string): string => {
      switch (dimension) {
        case "week": return weekRange(value);
        case "level": return UTILIZATION_LEVEL_STYLE[value as UtilizationLevel]?.label ?? value;
        case "person": return names[value] ?? value;
        default: return value;
      }
    };

    const byWeek = groupFacts(matching(facts, filters, ["week"]), "week");
    const points = weeks.map((id) => {
      const { planned, actual } = averages(byWeek.get(id) ?? []);
      return { id, label: shortDay(id), detail: `${COPY.week(weekRange(id))}: ${COPY.plannedValue(planned, actual)}`, values: [planned, actual] };
    });

    // The bars compare the finished weeks, or the one that is picked.
    const inPeriod = (rows: LoadFact[]) => (filters.week ? rows : rows.filter(past));
    const departments = [...groupFacts(inPeriod(matching(facts, filters, ["department", "person"])), "department")]
      .map(([id, group]) => ({ id, label: id, ...averages(group) }))
      .sort((a, b) => b.planned - a.planned || a.label.localeCompare(b.label));
    const mostPlanned = Math.max(FULL_WEEK, ...departments.map(({ planned }) => planned));

    const inFocus = facts.filter(({ dims }) => dims.week === focus);
    const loadRows = groupFacts(matching(inFocus, filters, ["level", "week"]), "level");
    const loadTotal = [...loadRows.values()].reduce((sum, group) => sum + group.length, 0);
    const load = LEVELS.filter((level) => loadRows.has(level)).map((id) => {
      const count = loadRows.get(id)?.length ?? 0;
      const share = Math.round((count / loadTotal) * 100);
      return { id, label: nameOf("level", id), value: COPY.loadValue(count, share), percent: share };
    });

    // With a department picked, the grid opens up into its people.
    const heatBy = filters.department ? "person" : "department";
    const heatRows = [...groupFacts(matching(facts, filters, ["week", "person"]), heatBy)]
      .map(([id, group]) => {
        const weeksOf = groupFacts(group, "week");
        const cells = weeks.map((week) => {
          const { planned, actual } = averages(weeksOf.get(week) ?? []);
          return { value: planned, detail: `${nameOf(heatBy, id)}, ${weekRange(week)}: ${COPY.plannedValue(planned, actual)}` };
        });
        return { id, label: nameOf(heatBy, id), planned: averages(group).planned, cells };
      })
      .sort((a, b) => b.planned - a.planned || a.label.localeCompare(b.label))
      .slice(0, ANALYTICS_HEAT_ROWS)
      .map((row) => ({ ...row, end: `${Math.round(row.planned)}%` }));

    const picked = matching(facts, filters);
    const period = averages(inPeriod(picked));
    const pickedNow = matching(inFocus, filters, ["week"]);
    const people = [...groupFacts(inPeriod(picked), "person")]
      .map(([id, group]) => ({ name: nameOf("person", id), department: group[0].dims.department, level: nameOf("level", group[0].dims.level), hours: group.reduce((sum, { hours }) => sum + hours, 0), ...averages(group) }))
      .sort((a, b) => b.planned - a.planned || a.name.localeCompare(b.name));
    return {
      nameOf, points, load, heatBy, heatRows, people, focus,
      nowIndex: weeks.indexOf(thisWeek),
      max: Math.max(FULL_WEEK, niceMax(Math.max(0, ...points.flatMap(({ values }) => values.map((value) => value ?? 0))))),
      departments: departments.map(({ id, label, planned, actual }) => ({ id, label, value: COPY.plannedValue(planned, actual), percent: (planned / mostPlanned) * 100 })),
      columns: weeks.map((id) => ({ id, label: shortDay(id) })),
      totals: {
        ...period,
        ahead: averages(matching(facts, filters, ["week"]).filter(({ dims }) => dims.week > thisWeek)).planned,
        weeksAhead: weeks.filter((week) => week > thisWeek).length,
        people: pickedNow.length,
        over: pickedNow.filter(({ dims }) => dims.level === "over").length,
        free: pickedNow.filter(({ planned }) => planned === 0).length,
      },
    };
  }, [data, thisWeek, filters]);
}
