"use client";

import { useMemo, useState } from "react";
import { Filter, X } from "lucide-react";

import { BandPerformance } from "@/components/dashboard/pulse/insights/BandPerformance";
import { TrendChart, type TrendPoint } from "@/components/dashboard/pulse/insights/TrendChart";
import {
  Calibration,
  CycleAtAGlance,
  Departments,
  INSIGHTS_CARD,
  LevelPill,
  PeopleToAct,
  ScaleComparison,
} from "@/components/dashboard/pulse/insights/InsightsParts";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { usePulseInsights } from "@/hooks/pulse/usePulse";
import { cn } from "@/lib/utils";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { useClientPagination } from "@/hooks/useClientPagination";
import { ExportButtons } from "@/components/dashboard/pulse/admin/ExportButtons";
import type { PulseReport } from "@/utils/pulse/pulseExport";
import type { InsightsCycleReport, InsightsEmployee, InsightsFilters, InsightsManagerType } from "@/types/kpi";
import { formatMonthLabel, shiftMonth } from "@/utils/pulseMonth";
import { isMonthReport } from "@/utils/pulse/insightsReading";

const CARD = INSIGHTS_CARD;

function EmployeesTable({ report }: { report: InsightsCycleReport }) {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? report.employees.filter((e) => [e.name, e.emp_id, e.department].some((v) => String(v ?? "").toLowerCase().includes(q))) : report.employees;
  }, [report.employees, query]);

  const resultPages = useClientPagination(rows, { pageSize: 25, pageSizeOptions: [25, 50, 100], resetKeys: [query, report.cycle_key] });

  const month = isMonthReport(report);
  const heading = month ? `${report.cycle_label} final scores` : "Six-month results";
  const buildReport = (): PulseReport => ({
    title: `Pulse ${month ? "final scores" : "six-month results"}`,
    subtitle: report.cycle_label,
    fileName: `pulse-${report.cycle_key}-results`,
    sections: [
      {
        title: heading,
        summary: [
          ["Average", report.stats.mean?.toFixed(2) ?? "—"],
          ["Median", report.stats.median?.toFixed(2) ?? "—"],
          ["With a result", `${report.employees_with_result} of ${report.employees_total}`],
          ["Promotion-eligible", String(report.promotion_eligible_count)],
        ],
        columns: [
          { label: "Rank", width: 0.5, align: "right" },
          { label: "Employee", width: 2 },
          { label: "Employee ID" },
          { label: "Department", width: 1.4 },
          { label: "Band", width: 0.7 },
          { label: "Months", align: "right" },
          { label: "Self", align: "right" },
          { label: "Manager", align: "right" },
          { label: "Result", align: "right" },
          { label: "Percentile", align: "right" },
          { label: "Promotion" },
        ],
        rows: report.employees.map((e: InsightsEmployee, i: number) => [
          e.six_month_result == null ? "" : String(i + 1),
          e.name,
          e.emp_id ?? "",
          e.department ?? "",
          e.band ?? "",
          `${e.months_finalised}/${report.months.length}`,
          e.employee_average?.toFixed(2) ?? "",
          e.manager_average?.toFixed(2) ?? "",
          e.six_month_result?.toFixed(2) ?? "",
          e.percentile == null ? "" : String(e.percentile),
          e.promotion_eligible ? "Eligible" : "",
        ]),
      },
      {
        title: "By department",
        columns: [{ label: "Department", width: 2 }, { label: "People", align: "right" }, { label: "Average", align: "right" }],
        rows: report.departments.map((d) => [d.department, String(d.employees), d.average?.toFixed(2) ?? ""]),
      },
      {
        title: "Manager calibration",
        columns: [
          { label: "Manager", width: 2 },
          { label: "Reviews", align: "right" },
          { label: "Self average", align: "right" },
          { label: "Manager average", align: "right" },
          { label: "Gap", align: "right" },
        ],
        rows: (report.calibration ?? []).map((c) => [c.name, String(c.reviews), c.employee_average?.toFixed(2) ?? "", c.manager_average?.toFixed(2) ?? "", c.gap?.toFixed(2) ?? ""]),
        empty: "No manager reviews this cycle yet.",
      },
    ],
  });

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">{heading}</h3>
          <p className="mt-0.5 text-xs text-wt-text-muted">
            {month ? "Each person's approved final score, the same figure Approvals shows." : `Each person's result is the average of their monthly final scores in ${report.cycle_label}.`} Percentile is the share of
            people at or below them.
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="w-full sm:w-64">
            <SearchInput id="pulse-insights-search" value={query} onChange={setQuery} placeholder="Search name, ID or department" aria-label="Search results" />
          </div>
          <ExportButtons build={buildReport} disabled={report.employees.length === 0} />
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-wt-border bg-wt-surface-1">
        <table className="wt-stack-table w-full text-sm lg:min-w-[44rem]">
          <thead>
            <tr className="border-b border-wt-border text-left text-xs font-semibold text-wt-text-muted">
              <th className="px-4 py-2.5">#</th>
              <th className="px-4 py-2.5">Employee</th>
              <th className="px-4 py-2.5">Months</th>
              <th className="px-4 py-2.5 text-right">Self</th>
              <th className="px-4 py-2.5 text-right">Manager</th>
              <th className="px-4 py-2.5 text-right">Result</th>
              <th className="px-4 py-2.5 text-right">Percentile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wt-border">
            {resultPages.pageItems.map((e: InsightsEmployee) => (
              <tr key={e.user_id} className="transition-colors hover:bg-wt-surface-2/50">
                <td data-label="Rank" className="px-4 py-3 tabular-nums text-wt-text-faint">{e.six_month_result == null ? "—" : report.employees.indexOf(e) + 1}</td>
                <td data-wide className="px-4 py-3">
                  <p className="font-medium text-wt-text">{e.name}</p>
                  <p className="text-xs text-wt-text-muted">{[e.emp_id, e.band, e.department].filter(Boolean).join(" · ")}</p>
                </td>
                <td data-label="Months" className="px-4 py-3 tabular-nums text-wt-text-muted">
                  {e.months_finalised}/{report.months.length}
                </td>
                <td data-label="Self" className="px-4 py-3 text-right">
                  <LevelPill score={e.employee_average} short exact className="justify-end" />
                </td>
                <td data-label="Manager" className="px-4 py-3 text-right">
                  <LevelPill score={e.manager_average} short exact className="justify-end" />
                </td>
                <td data-label="Result" className="px-4 py-3 text-right">
                  <span className="inline-flex flex-wrap items-center justify-end gap-2">
                    <LevelPill score={e.six_month_result} exact />
                    {e.promotion_eligible ? (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                        Promotion
                      </span>
                    ) : null}
                  </span>
                </td>
                <td data-label="Percentile" className="px-4 py-3 text-right tabular-nums text-wt-text-muted">{e.percentile == null ? "—" : `${e.percentile}%`}</td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td data-wide colSpan={7} className="px-4 py-8 text-center text-sm text-wt-text-muted">
                  No one matches that search.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <ListPagination
        page={resultPages.page}
        totalPages={resultPages.totalPages}
        totalItems={resultPages.totalItems}
        rangeStart={resultPages.rangeStart}
        rangeEnd={resultPages.rangeEnd}
        pageSize={resultPages.pageSize}
        pageSizeOptions={resultPages.pageSizeOptions}
        onPageChange={resultPages.setPage}
        onPageSizeChange={resultPages.setPageSize}
      />
    </section>
  );
}

const ANY = "";
/** The dropdown treats "" as "nothing chosen" and shows its placeholder, so "All …" gets its own option value. */
const ALL = "all";
const pick = (v: string) => (v === ALL ? ANY : v);

type FilterState = { projectCode: string; managerId: string; managerType: "" | InsightsManagerType };
const NO_FILTERS: FilterState = { projectCode: ANY, managerId: ANY, managerType: ANY };

/** Narrow every chart and table to one project, one reviewing manager and/or one manager type. */
function FilterBar({
  options,
  value,
  onChange,
}: {
  options: InsightsFilters | undefined;
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  const active = value.projectCode !== ANY || value.managerId !== ANY || value.managerType !== ANY;
  if (!options && !active) return null;
  const projects = options?.projects ?? [];
  const managers = options?.managers ?? [];
  const types = options?.manager_types ?? [];
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-wt-border bg-wt-surface-1 px-4 py-3">
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-wt-text-muted">
        <Filter className="size-3.5" aria-hidden /> Filter
      </span>
      <div className="w-full sm:w-56">
        <DropdownSelect
          value={value.projectCode || ALL}
          onChange={(v) => onChange({ ...value, projectCode: pick(v) })}
          options={[{ value: ALL, label: "All projects" }, ...projects.map((p) => ({ value: p.code, label: p.name }))]}
          disabled={projects.length === 0}
          aria-label="Project"
          clearSelectionOnEmptyInput={false}
        />
      </div>
      <div className="w-full sm:w-52">
        <DropdownSelect
          value={value.managerType || ALL}
          onChange={(v) => onChange({ ...value, managerType: pick(v) as FilterState["managerType"] })}
          options={[{ value: ALL, label: "All manager types" }, ...types.map((t) => ({ value: t.key, label: t.label }))]}
          disabled={types.length === 0}
          aria-label="Manager type"
          clearSelectionOnEmptyInput={false}
        />
      </div>
      <div className="w-full sm:w-56">
        <DropdownSelect
          value={value.managerId || ALL}
          onChange={(v) => onChange({ ...value, managerId: pick(v) })}
          options={[{ value: ALL, label: "All managers" }, ...managers.map((m) => ({ value: String(m.id), label: m.name }))]}
          disabled={managers.length === 0}
          aria-label="Manager"
          clearSelectionOnEmptyInput={false}
        />
      </div>
      {active ? (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange(NO_FILTERS)}>
          <X className="mr-1 size-3.5" aria-hidden /> Clear filters
        </Button>
      ) : null}
    </div>
  );
}

/** A short "WebTrak · Delivery Manager" line describing the filters in effect, or null when none are. */
function filterSummary(options: InsightsFilters | undefined, value: FilterState): string | null {
  const parts = [
    value.projectCode ? options?.projects.find((p) => p.code === value.projectCode)?.name ?? value.projectCode : null,
    value.managerType ? options?.manager_types.find((t) => t.key === value.managerType)?.label ?? value.managerType : null,
    value.managerId ? options?.managers.find((m) => String(m.id) === value.managerId)?.name ?? null : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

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

  if (query.isLoading) return <SectionLoading label="" />;
  if (query.isError || !data) {
    return <LoadFailed what="the insights" onRetry={() => void query.refetch()} />;
  }
  const report = data.cycle;
  const filtered = filterSummary(data.filters, filters);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">{shownMonth ? `How ${report.cycle_label} went` : `How the ${report.cycle_label} cycle is going`}</h3>
          <p className="mt-0.5 text-xs text-wt-text-muted">
            {shownMonth ? "Approved final scores for the month." : "A person's six-month result is the average of their monthly final scores."}
            {previous ? ` Changes are against ${previous.cycle_label}.` : ""}
          </p>
        </div>
        <div className="w-full sm:w-64">
          <DropdownSelect
            value={activeKey}
            onChange={(v) => {
              setCycleKey(v);
              setPeriod("latest");
              setFilters(NO_FILTERS); // projects and managers differ per cycle
            }}
            options={data.cycles.map((c) => ({ value: c.key, label: c.label }))}
            placeholder="Choose a cycle"
            aria-label="Review cycle"
          />
        </div>
      </div>

      {(data.scored_months?.length ?? 0) > 0 ? (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Period">
          {[...(data.scored_months ?? []).map((m) => ({ value: m, label: formatMonthLabel(m) })), { value: "cycle", label: "Six-month average" }].map((option) => {
            const active = option.value === (shownMonth ?? "cycle");
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setPeriod(option.value)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                  active
                    ? "border-[var(--wt-brand)] bg-[var(--wt-brand)] text-[var(--wt-brand-text)]"
                    : "border-wt-border bg-wt-surface-1 text-wt-text-muted hover:border-[var(--wt-brand)]/40"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <FilterBar options={data.filters} value={filters} onChange={setFilters} />

      <div className={cn("space-y-3 transition-opacity", query.isFetching && query.isPlaceholderData && "opacity-60")}>
        <CycleAtAGlance report={report} previous={previous} />
      </div>

      <BandPerformance report={report} previous={previous} filtered={filtered} />

      <Departments report={report} previous={previous} />

      {/* Two by two, each pair the same height; an odd last card takes the whole row. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:[&>*:last-child:nth-child(odd)]:col-span-2">
        <div className={CARD}>
          <h3 className="text-base font-semibold text-wt-text">People to act on</h3>
          <p className="mt-0.5 mb-4 text-xs text-wt-text-muted">Who to talk to, and why.</p>
          <PeopleToAct report={report} />
        </div>
        <Calibration report={report} />
        <ScaleComparison report={report} />
      </div>

      {trendMonths.length > 0 ? (
        <div className={CARD}>
          <h3 className="text-base font-semibold text-wt-text">Month by month</h3>
          <p className="mt-0.5 text-xs text-wt-text-muted">Everyone&apos;s average self rating, manager rating and final score over the last 12 months.</p>
          <div className="mt-4">
            <TrendChart points={trend} />
          </div>
        </div>
      ) : null}

      <EmployeesTable report={report} />
    </div>
  );
}
