"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useMemo, useState } from "react";

import { ExportButtons } from "@/components/dashboard/pulse/admin/ExportButtons";
import { INSIGHTS_CARD, LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { useClientPagination } from "@/hooks/useClientPagination";
import { cn } from "@/lib/utils";
import type { InsightsCycleReport, InsightsEmployee } from "@/types/kpi";
import { isMonthReport } from "@/utils/pulse/insightsReading";
import { insightsHeading, insightsReport } from "@/utils/pulse/insightsReport";

const HEADS: readonly { label: string; right?: boolean }[] = [
  { label: "Rank" },
  { label: "Employee" },
  { label: "Months" },
  { label: "Self", right: true },
  { label: "Manager", right: true },
  { label: "Result", right: true },
  { label: "Percentile", right: true },
];

/** Everyone in the report, best result first: their own rating, their manager's, and the result. */
export function ResultsTable({ report }: { report: InsightsCycleReport }) {
  // What is typed in the search field.
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? report.employees.filter((e) => [e.name, e.emp_id, e.department].some((v) => String(v ?? "").toLowerCase().includes(q))) : report.employees;
  }, [report.employees, query]);
  const pages = useClientPagination(rows, { pageSize: 25, pageSizeOptions: [25, 50, 100], resetKeys: [query, report.cycle_key] });
  const about = isMonthReport(report) ? "Each person's approved final score, the same figure Approvals shows." : `Each person's result is the average of their monthly final scores in ${report.cycle_label}.`;

  return (
    <section className={cn(INSIGHTS_CARD, "space-y-3")}>
      <SectionHeading title={insightsHeading(report)} description={`${about} Percentile is the share of people at or below them.`} />
      <div className="wt-list-workspace">
        <ListToolbar
          search={<SearchInput id="pulse-insights-search" value={query} onChange={setQuery} placeholder="Name, ID or department" aria-label="Search results" />}
          count={`${rows.length} ${rows.length === 1 ? "person" : "people"}`}
          actions={<ExportButtons build={() => insightsReport(report)} disabled={report.employees.length === 0} />}
        />
        {rows.length === 0 ? (
          query ? <EmptyState title="No one matches that search" action={<Button type="button" variant="outline" onClick={() => setQuery("")}>Clear search</Button>} /> : <EmptyState title="No results yet" description="They appear as reviews are approved." />
        ) : (
          <div className="overflow-x-auto">
            <table className="wt-stack-table w-full text-sm lg:min-w-[44rem]">
              <thead>
                <tr className="border-b border-wt-border text-left">
                  {HEADS.map((h) => <th key={h.label} scope="col" className={cn("px-4 py-2", h.right && "text-right")}>{h.label}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-wt-border">
                {pages.pageItems.map((e: InsightsEmployee) => (
                  <tr key={e.user_id} className="transition-colors hover:bg-wt-surface-2">
                    <td data-label="Rank" className="px-4 py-2 tabular-nums text-wt-text-muted">{e.six_month_result == null ? "—" : report.employees.indexOf(e) + 1}</td>
                    <td data-wide className="px-4 py-2">
                      <WithFace name={e.name} who={personKey({ userId: e.user_id })}><span className="block font-medium text-wt-text">{e.name}</span>
                      <span className="block text-xs text-wt-text-muted">{[e.emp_id, e.band, e.department].filter(Boolean).join(" · ")}</span></WithFace>
                    </td>
                    <td data-label="Months" className="px-4 py-2 tabular-nums text-wt-text-muted">{e.months_finalised}/{report.months.length}</td>
                    <td data-label="Self" className="px-4 py-2 text-right"><LevelPill score={e.employee_average} short exact /></td>
                    <td data-label="Manager" className="px-4 py-2 text-right"><LevelPill score={e.manager_average} short exact /></td>
                    <td data-label="Result" className="px-4 py-2 text-right">
                      <LevelPill score={e.six_month_result} short exact />
                      {e.promotion_eligible ? <span className="block text-xs text-wt-success">Promotion eligible</span> : null}
                    </td>
                    <td data-label="Percentile" className="px-4 py-2 text-right tabular-nums text-wt-text-muted">{e.percentile == null ? "—" : `${e.percentile}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="wt-data-pagination wt-flush">
          <ListPagination page={pages.page} totalPages={pages.totalPages} totalItems={pages.totalItems} rangeStart={pages.rangeStart} rangeEnd={pages.rangeEnd} pageSize={pages.pageSize} pageSizeOptions={pages.pageSizeOptions} onPageChange={pages.setPage} onPageSizeChange={pages.setPageSize} />
        </div>
      </div>
    </section>
  );
}
