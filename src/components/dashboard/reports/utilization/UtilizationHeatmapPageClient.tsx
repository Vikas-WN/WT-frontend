"use client";

import { useMemo, useState } from "react";

import { UtilizationCellDetail } from "@/components/dashboard/reports/utilization/UtilizationCellDetail";
import { UtilizationFilters } from "@/components/dashboard/reports/utilization/UtilizationFilters";
import { UtilizationGrid } from "@/components/dashboard/reports/utilization/UtilizationGrid";
import { UtilizationSummary } from "@/components/dashboard/reports/utilization/UtilizationSummary";
import type { SelectedCell } from "@/components/dashboard/reports/utilization/UtilizationTeamRows";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { Button } from "@/components/ui/button";
import { REPORT_COPY } from "@/constants/reports";
import { UTILIZATION_COPY as COPY, UTILIZATION_DEFAULT_WEEKS, UTILIZATION_WEEKS_BEFORE_NOW, type UtilizationMetric } from "@/constants/utilizationHeatmap";
import { useWeeklyUtilization } from "@/hooks/reports/useWeeklyUtilization";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { formatApiDate, parseApiDate } from "@/utils/apiDate";
import { bandCounts, mondayOf, shortDay, startOfViewWeek } from "@/utils/utilizationDisplay";

/** HR / Admin: a week-by-week heatmap of planned and actual utilisation, by person and department. */
export function UtilizationHeatmapPageClient() {
  const { hasHrAccess } = useDashboardAccess();
  // UI state: the measure, filters, how far the window has been moved, and the cell whose details are open.
  const [metric, setMetric] = useState<UtilizationMetric>("planned");
  const [weeks, setWeeks] = useState<number>(UTILIZATION_DEFAULT_WEEKS);
  const [department, setDepartment] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [shift, setShift] = useState(0);
  const [selected, setSelected] = useState<SelectedCell | null>(null);
  const search = useSearchTerm(searchInput);

  const today = useMemo(() => new Date(), []);
  const start = formatApiDate(startOfViewWeek(today, UTILIZATION_WEEKS_BEFORE_NOW, shift));
  const query = useWeeklyUtilization({ start, weeks, department: department || undefined, search });
  const data = query.data;

  const focusIndex = useMemo(() => {
    const now = mondayOf(today).getTime();
    return Math.max(0, data?.weeks.findIndex((week) => parseApiDate(week)?.getTime() === now) ?? 0);
  }, [data, today]);
  const counts = useMemo(() => (data ? bandCounts(data.people.map((person) => person.weeks[focusIndex]?.planned_percent ?? 0), data.thresholds) : null), [data, focusIndex]);
  const focusDate = data ? parseApiDate(data.weeks[focusIndex]) : null;
  const clear = () => {
    setSearchInput("");
    setDepartment("");
  };

  return (
    <ReportPage title={COPY.title} description={COPY.description} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      {data?.people.length && counts && focusDate ? <UtilizationSummary counts={counts} weekLabel={shortDay(focusDate)} thresholds={data.thresholds} /> : null}
      <section aria-label={COPY.grid} className="wt-list-workspace">
        <UtilizationFilters metric={metric} onMetric={setMetric} departments={data?.departments ?? []} department={department} onDepartment={setDepartment} search={searchInput} onSearch={setSearchInput} weeks={weeks} onWeeks={setWeeks} onShift={(delta) => setShift((s) => s + delta)} onReset={() => setShift(0)} shifted={shift !== 0} />
        {data?.people.length ? (
          <UtilizationGrid weeks={data.weeks} people={data.people} teams={data.teams} metric={metric} thresholds={data.thresholds} selected={selected} onSelect={setSelected} />
        ) : data ? (
          <EmptyState title={COPY.noData} description={COPY.noDataHint} action={department || search ? <Button type="button" variant="outline" onClick={clear}>{COPY.clearFilters}</Button> : undefined} />
        ) : query.isPending ? (
          <TableRowsSkeleton rows={10} columns={6} />
        ) : (
          <EmptyState title={REPORT_COPY.loadFailed} description={REPORT_COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
        )}
      </section>
      {data ? <UtilizationCellDetail person={selected ? data.people.find((person) => person.email === selected.email) : undefined} index={selected?.index ?? 0} thresholds={data.thresholds} onClose={() => setSelected(null)} /> : null}
    </ReportPage>
  );
}
