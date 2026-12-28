"use client";

import { useMemo, useState } from "react";

import { BandPerformance } from "@/components/dashboard/pulse/insights/BandPerformance";
import { filterSummary, InsightsFilters, NO_FILTERS, type FilterState } from "@/components/dashboard/pulse/insights/InsightsFilters";
import { Calibration, CycleAtAGlance, Departments, INSIGHTS_CARD, PeopleToAct, ScaleComparison } from "@/components/dashboard/pulse/insights/InsightsParts";
import { ResultsTable } from "@/components/dashboard/pulse/insights/ResultsTable";
import { TrendChart, type TrendPoint } from "@/components/dashboard/pulse/insights/TrendChart";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { usePulseInsights } from "@/hooks/pulse/usePulse";
import { cn } from "@/lib/utils";
import { formatMonthLabel, shiftMonth } from "@/utils/pulseMonth";

/** Pulse insights for HR/Admin: pick a six-month cycle to see how results are distributed (bell curve), how each person
 *  did over the cycle, and how ratings moved across the last 12 months. */
export function InsightsPanel() {
  const [cycleKey, setCycleKey] = useState("");
  const [filters, setFilters] = useState<FilterState>(NO_FILTERS);
  // What the page reports: the latest month with final scores, one chosen month, or the six-month average.
  const [period, setPeriod] = useState<string>("latest");
  const filterParams = {
    projectCode: filters.projectCode || undefined,
    managerId: filters.managerId ? Number(filters.managerId) : undefined,
    managerType: filters.managerType || undefined,
  };
  const query = usePulseInsights({ cycleKey, month: period === "cycle" ? undefined : period, ...filterParams });
  const data = query.data;
  const shownMonth = data?.month ?? null;

  // What to compare with, using the same filters: the month before when one month is shown, otherwise the cycle before
  // (cycles come newest first).
  const activeKey = cycleKey || data?.cycle_key || "";
  const cycleIndex = (data?.cycles ?? []).findIndex((c) => c.key === activeKey);
  const previousMonth = shownMonth ? shiftMonth(shownMonth, -1) : undefined;
  const previousKey = previousMonth ?? (cycleIndex >= 0 ? data?.cycles[cycleIndex + 1]?.key : undefined);
  const previousQuery = usePulseInsights({ cycleKey: previousKey ?? "", month: previousMonth, ...filterParams }, { enabled: Boolean(previousKey) });
  const previousData = previousQuery.data;
  const matches = previousMonth ? previousData?.month === previousMonth : previousData?.cycle_key === previousKey && !previousData?.month;
  const previous = previousKey && matches ? (previousData?.cycle ?? null) : null;

  const trend: TrendPoint[] = useMemo(
    () => (data?.year ?? []).map((m) => ({ month: m.month, employee: m.employee_average, manager: m.manager_average, final: m.final_average })),
    [data?.year]
  );
  const trendMonths = trend.filter((p) => p.final != null).map((p) => p.month);

  if (query.isLoading) return <TableRowsSkeleton rows={8} columns={4} />;
  if (query.isError || !data) {
    return <LoadFailed what="the insights" onRetry={() => void query.refetch()} />;
  }
  const report = data.cycle;
  const filtered = filterSummary(data.filters, filters);

  const months = data.scored_months ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <DropdownSelect
          className="w-full sm:w-56"
          value={activeKey}
          onChange={(v) => {
            setCycleKey(v);
            setPeriod("latest");
            setFilters(NO_FILTERS); // projects and managers differ per cycle
          }}
          options={data.cycles.map((c) => ({ value: c.key, label: c.label }))}
          placeholder="Choose a cycle"
          aria-label="Review cycle"
          showClear={false}
        />
        {months.length > 0 ? (
          <DropdownSelect
            className="w-full sm:w-52"
            value={shownMonth ?? "cycle"}
            onChange={setPeriod}
            options={[...months.map((m) => ({ value: m, label: formatMonthLabel(m) })), { value: "cycle", label: "Six-month average" }]}
            aria-label="Period"
            showClear={false}
            clearSelectionOnEmptyInput={false}
          />
        ) : null}
        <InsightsFilters options={data.filters} value={filters} onChange={setFilters} />
      </div>

      <div className={cn("space-y-5 transition-opacity", query.isFetching && query.isPlaceholderData && "opacity-60")}>
        <SectionHeading
          title={shownMonth ? `How ${report.cycle_label} went` : `How the ${report.cycle_label} cycle is going`}
          description={`${shownMonth ? "Approved final scores for the month." : "A person's six-month result is the average of their monthly final scores."}${previous ? ` Changes are against ${previous.cycle_label}.` : ""}`}
        />
        <CycleAtAGlance report={report} previous={previous} />
        <BandPerformance report={report} previous={previous} filtered={filtered} />

        <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
          <section className={INSIGHTS_CARD}>
            <h2 className="mb-2 text-base font-semibold text-wt-text">People to act on</h2>
            <PeopleToAct report={report} />
          </section>
          <Calibration report={report} />
          <Departments report={report} previous={previous} />
          <ScaleComparison report={report} />
        </div>

        {trendMonths.length > 0 ? (
          <section className={INSIGHTS_CARD}>
            <SectionHeading title="Month by month" description="Everyone's average self rating, manager rating and final score over the last 12 months." />
            <TrendChart points={trend} className="mt-3" />
          </section>
        ) : null}

        <ResultsTable report={report} />
      </div>
    </div>
  );
}
