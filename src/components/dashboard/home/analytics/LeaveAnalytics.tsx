"use client";

import Link from "next/link";
import { useState } from "react";

import { FilterBar } from "@/components/dashboard/home/analytics/FilterBar";
import { LeaveFigures } from "@/components/dashboard/home/analytics/LeaveFigures";
import { RankedBars } from "@/components/dashboard/home/analytics/RankedBars";
import { SelectionTable } from "@/components/dashboard/home/analytics/SelectionTable";
import { StackedColumns } from "@/components/dashboard/home/analytics/StackedColumns";
import { CardEmpty, CardError, CardSkeleton, HomeCard } from "@/components/dashboard/home/HomeCard";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ANALYTICS_COPY, DIMENSION_LABELS } from "@/constants/homeAnalytics";
import { LEAVE_ANALYTICS_COPY as COPY, LEAVE_SPLITS, LEAVE_STATES } from "@/constants/homeLeaveCard";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useChartFilters } from "@/hooks/analytics/useChartFilters";
import { useLeaveCharts } from "@/hooks/analytics/useLeaveCharts";

const COLUMNS = [{ label: COPY.datesColumn }, { label: COPY.daysColumn, numeric: true }, { label: DIMENSION_LABELS.type }, { label: DIMENSION_LABELS.state }];
const LOADING_ROWS = 6;

/** My leave this calendar year: what is left, what was used, and when. */
export function LeaveAnalytics({ today }: { today: Date }) {
  const filters = useChartFilters();
  const charts = useLeaveCharts(today, filters);
  // UI state: what the bars are split by.
  const [split, setSplit] = useState<string>(LEAVE_SPLITS[0]);
  const { query, year } = charts;
  const picked = filters.filters;

  if (query.isPending || query.isError || charts.isEmpty) {
    return (
      <>
        <LeaveFigures year={year} />
        <HomeCard title={COPY.byMonth(year)}>
          {query.isPending ? <CardSkeleton rows={LOADING_ROWS} /> : query.isError ? <CardError onRetry={() => void query.refetch()} /> : <CardEmpty text={COPY.empty(year)} action={<Link href={DASHBOARD_ROUTES.leave} className="font-medium text-wt-brand hover:underline">{COPY.plan}</Link>} />}
        </HomeCard>
      </>
    );
  }
  return (
    <>
      <LeaveFigures year={year} charted={charts} />
      <FilterBar filters={filters} nameOf={charts.nameOf} />
      <div className="grid gap-4 lg:grid-cols-3">
        <HomeCard title={COPY.byMonth(year)} className="lg:col-span-2">
          <StackedColumns label={COPY.byMonth(year)} series={LEAVE_STATES} columns={charts.columns} selected={picked.month} onSelect={(month) => filters.toggle({ month })} selectedSeries={picked.state} onSelectSeries={(state) => filters.toggle({ state })} isPickable={() => true} />
        </HomeCard>
        <HomeCard title={COPY.breakdown} headerRight={<SegmentedTabs label={ANALYTICS_COPY.breakdownBy} value={split} onChange={setSplit} options={LEAVE_SPLITS.map((value) => ({ value, label: DIMENSION_LABELS[value] }))} />}>
          <RankedBars key={split} label={COPY.breakdown} bars={charts.bars(split)} selected={picked[split]} onSelect={(value) => filters.toggle({ [split]: value })} />
        </HomeCard>
        <div className="min-w-0 lg:col-span-3">
          <SelectionTable title={COPY.list} fileName={`my-leave-${year}`} columns={COLUMNS} rows={charts.rows} />
        </div>
      </div>
    </>
  );
}
