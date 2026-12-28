"use client";

import { useState } from "react";

import { FilterBar } from "@/components/dashboard/home/analytics/FilterBar";
import { HeatGrid } from "@/components/dashboard/home/analytics/HeatGrid";
import { RankedBars } from "@/components/dashboard/home/analytics/RankedBars";
import { SelectionTable } from "@/components/dashboard/home/analytics/SelectionTable";
import { StackedColumns } from "@/components/dashboard/home/analytics/StackedColumns";
import { TimeFigures } from "@/components/dashboard/home/analytics/TimeFigures";
import { CardEmpty, HomeCard } from "@/components/dashboard/home/HomeCard";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ANALYTICS_COPY as COPY, DIMENSION_LABELS } from "@/constants/homeAnalytics";
import { hoursFigure } from "@/constants/homeInsights";
import { useChartFilters } from "@/hooks/analytics/useChartFilters";
import { useTimeCharts } from "@/hooks/analytics/useTimeCharts";
import type { TimeFacts } from "@/hooks/analytics/useTimeFacts";
import { dateOf, weekOf } from "@/utils/analytics/analyticsWeeks";
import { formatApiDate as isoDate, weekDaysMonSun } from "@/utils/timelog/weekDates";

const MY_SPLITS = ["project", "task", "status"] as const;
const TEAM_SPLITS = ["person", "status"] as const;
const MY_COLUMNS = ["day", "project", "task", "status"] as const;
const TEAM_COLUMNS = ["day", "person", "status"] as const;

/** Submitted time, mine or my team's. Every chart filters the others. */
export function TimeAnalytics({ data, today, weeks, isTeam }: { data: TimeFacts; today: Date; weeks: number; isTeam: boolean }) {
  const filters = useChartFilters();
  const charts = useTimeCharts({ data, filters, today, weeks, isTeam });
  const splits: readonly string[] = isTeam ? TEAM_SPLITS : MY_SPLITS;
  const tableDims: readonly string[] = isTeam ? TEAM_COLUMNS : MY_COLUMNS;
  // UI state: what the bars are split by. With a single project, its tasks say more.
  const [split, setSplit] = useState(!isTeam && new Set(data.facts.map(({ dims }) => dims.project)).size === 1 ? "task" : splits[0]);
  if (data.facts.length === 0) return <HomeCard title={COPY.byWeek}><CardEmpty text={isTeam ? COPY.emptyTeam : COPY.empty} /></HomeCard>;

  const { filters: picked } = filters;
  const dayAt = (week: string, weekday: string) => isoDate(weekDaysMonSun(dateOf(week))[Number(weekday)]);
  const isCellPicked = (row: string, column: string) =>
    isTeam
      ? (!picked.person || picked.person === row) && (!picked.week || picked.week === column) && (!picked.day || weekOf(picked.day) === column)
      : (!picked.week || picked.week === row) && (!picked.day || picked.day === dayAt(row, column));

  return (
    <>
      <FilterBar filters={filters} nameOf={charts.nameOf} />
      <TimeFigures totals={charts.totals} weeks={weeks} isTeam={isTeam} />
      {data.cut ? <p className="text-sm text-wt-text-muted">{COPY.cut}</p> : null}
      <div className="grid gap-4 lg:grid-cols-3">
        <HomeCard title={COPY.byWeek} className="lg:col-span-2">
          <StackedColumns label={COPY.byWeek} series={charts.series} columns={charts.columns} selected={picked.week ?? (picked.day && weekOf(picked.day))} onSelect={(week) => filters.replace({ week }, ["day"])} selectedSeries={picked[charts.seriesBy]} onSelectSeries={(id) => filters.toggle({ [charts.seriesBy]: id })} isPickable={charts.canPickSeries} />
        </HomeCard>
        <HomeCard title={COPY.breakdown} headerRight={<SegmentedTabs label={COPY.breakdownBy} value={split} onChange={setSplit} options={splits.map((value) => ({ value, label: DIMENSION_LABELS[value] }))} />}>
          <RankedBars key={split} label={COPY.breakdown} bars={charts.bars(split)} selected={picked[split]} onSelect={(value) => filters.toggle({ [split]: value })} />
        </HomeCard>
        <HomeCard title={isTeam ? COPY.whenTeam : COPY.when} className={isTeam ? "lg:col-span-3" : undefined}>
          <HeatGrid
            label={isTeam ? COPY.whenTeam : COPY.when}
            columns={charts.heat.columns}
            rows={charts.heat.rows}
            largest={charts.largest}
            isSelected={isCellPicked}
            hasSelection={Boolean(picked.week || picked.day || picked.person)}
            onSelect={(row, column) => (isTeam ? filters.replace({ person: row, week: column }, ["day"]) : filters.replace({ day: dayAt(row, column) }, ["week"]))}
          />
        </HomeCard>
        <div className={isTeam ? "min-w-0 lg:col-span-3" : "min-w-0 lg:col-span-2"}>
          <SelectionTable title={COPY.entries} fileName={isTeam ? "team-time" : "my-time"} columns={[...tableDims.map((dimension) => ({ label: DIMENSION_LABELS[dimension] })), { label: COPY.hoursColumn, numeric: true }]} rows={charts.picked.map(({ dims, hours }) => [...tableDims.map((dimension) => charts.nameOf(dimension, dims[dimension])), hoursFigure(hours)])} />
        </div>
      </div>
    </>
  );
}
