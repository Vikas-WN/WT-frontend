"use client";

import Link from "next/link";

import { FilterBar } from "@/components/dashboard/home/analytics/FilterBar";
import { HeatGrid } from "@/components/dashboard/home/analytics/HeatGrid";
import { RankedBars } from "@/components/dashboard/home/analytics/RankedBars";
import { SelectionTable } from "@/components/dashboard/home/analytics/SelectionTable";
import { TrendLines } from "@/components/dashboard/home/analytics/TrendLines";
import { CardEmpty, HomeCard } from "@/components/dashboard/home/HomeCard";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ANALYTICS_COPY, COMPANY_COPY as COPY } from "@/constants/homeAnalytics";
import { hoursFigure } from "@/constants/homeInsights";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useChartFilters } from "@/hooks/analytics/useChartFilters";
import { useCompanyCharts } from "@/hooks/analytics/useCompanyCharts";
import type { CompanyFacts } from "@/hooks/analytics/useCompanyFacts";
import { weekRange } from "@/utils/analytics/analyticsWeeks";

const FULL_WEEK = 100;
const TABLE_COLUMNS = [
  { label: COPY.columns.person }, { label: COPY.columns.department }, { label: COPY.columns.load },
  { label: COPY.columns.planned, numeric: true }, { label: COPY.columns.actual, numeric: true }, { label: COPY.columns.hours, numeric: true },
];
const percent = (value: number | null) => (value === null ? ANALYTICS_COPY.unknown : `${Math.round(value)}%`);

/** Everyone's planned and logged time, for HR and Admin. Every chart filters the others. */
export function CompanyAnalytics({ data, thisWeek }: { data: CompanyFacts; thisWeek: string }) {
  const filters = useChartFilters();
  const charts = useCompanyCharts({ data, thisWeek, filters });
  const { filters: picked } = filters;
  const { totals } = charts;
  if (data.facts.length === 0) return <HomeCard title={COPY.trend}><CardEmpty text={COPY.empty} /></HomeCard>;
  const focusLabel = picked.week ? weekRange(charts.focus) : COPY.thisWeek;

  return (
    <>
      <FilterBar filters={filters} nameOf={charts.nameOf} />
      <SummaryStrip
        label={ANALYTICS_COPY.figures}
        items={[
          { id: "planned", label: COPY.planned, value: percent(totals.planned), hint: COPY.plannedHint },
          { id: "actual", label: COPY.actual, value: percent(totals.actual), hint: COPY.actualHint },
          { id: "ahead", label: COPY.aheadFigure, value: percent(totals.ahead), hint: COPY.aheadHint(totals.weeksAhead) },
          { id: "over", label: COPY.over, value: totals.over, hint: COPY.peopleHint(totals.people), selected: picked.level === "over", onSelect: totals.over || picked.level === "over" ? () => filters.toggle({ level: "over" }) : undefined },
          { id: "free", label: COPY.free, value: totals.free, hint: COPY.peopleHint(totals.people) },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <HomeCard title={COPY.trend} note={COPY.trendNote} className="lg:col-span-2">
          <TrendLines label={COPY.trend} series={[COPY.planned, COPY.actual]} points={charts.points} max={charts.max} now={{ index: charts.nowIndex, label: COPY.ahead }} selected={picked.week} onSelect={(week) => filters.toggle({ week })} />
        </HomeCard>
        <HomeCard title={COPY.load} note={focusLabel}>
          <RankedBars label={COPY.load} bars={charts.load} selected={picked.level} onSelect={(level) => filters.toggle({ level })} />
        </HomeCard>
        <HomeCard title={COPY.departments}>
          <RankedBars label={COPY.departments} bars={charts.departments} selected={picked.department} onSelect={(department) => filters.replace({ department }, ["person"])} />
        </HomeCard>
        <HomeCard title={picked.department ? COPY.heatPeople(picked.department) : COPY.heat} className="lg:col-span-2" headerRight={<Link href={DASHBOARD_ROUTES["reports-section-2"]} className="rounded-sm text-xs font-medium text-wt-text-muted hover:text-wt-brand">{COPY.report}</Link>}>
          <HeatGrid
            label={COPY.heatHint}
            columns={charts.columns}
            rows={charts.heatRows}
            largest={FULL_WEEK}
            isSelected={(row, column) => (!picked[charts.heatBy] || picked[charts.heatBy] === row) && (!picked.week || picked.week === column)}
            hasSelection={Boolean(picked.week || picked.person)}
            onSelect={(row, week) => filters.toggle({ [charts.heatBy]: row, week })}
          />
        </HomeCard>
        <div className="min-w-0 lg:col-span-3">
          <SelectionTable title={COPY.people} fileName="planned-and-logged-time" columns={TABLE_COLUMNS} rows={charts.people.map((person) => [person.name, person.department, person.level, percent(person.planned), percent(person.actual), hoursFigure(person.hours)])} />
        </div>
      </div>
    </>
  );
}
