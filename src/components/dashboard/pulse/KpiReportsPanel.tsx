"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useMemo, useState } from "react";

import { EmployeeReport } from "@/components/dashboard/pulse/admin/reports/EmployeeReport";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import type { EmployeeSummary, MonthlySubmissionItem } from "@/types/kpi";

/** Every employee with at least one KPI submission — built client-side from
 *  the full submissions list rather than a dedicated employee-search
 *  endpoint, since that list already carries each employee's numeric id. */
function distinctEmployees(rows: MonthlySubmissionItem[]): EmployeeSummary[] {
  const byId = new Map<number, EmployeeSummary>();
  for (const row of rows) {
    if (!byId.has(row.employee.id)) byId.set(row.employee.id, row.employee);
  }
  return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
}

/** Admin/HR report: pick anyone with a submission and see their all-time
 *  summary, per-KPI employee-vs-manager averages, and every cycle's full
 *  side-by-side breakdown — with the review one click away for edits. */
export function KpiReportsPanel() {
  const [listTick, setListTick] = useState(0);
  const submissionsQuery = useLoad<MonthlySubmissionItem[]>(() => hrmsService.listAllMonthlySubmissions({}), [listTick]);
  const employees = useMemo(
    () => distinctEmployees(submissionsQuery.data ?? []),
    [submissionsQuery.data]
  );

  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.emp_id ?? "").toLowerCase().includes(q)
    );
  }, [employees, search]);

  const [selected, setSelected] = useState<EmployeeSummary | null>(null);
  const employeePages = usePaged(filtered, 14, [search]);

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6">
      <aside aria-label="People with a review" className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1 lg:sticky lg:top-5">
        <div className="border-b border-wt-border p-3">
          <SearchInput id="pulse-report-search" value={search} onChange={setSearch} placeholder="Name, ID or email" aria-label="Search people" />
        </div>
        {submissionsQuery.status === "loading" ? (
          <TableRowsSkeleton rows={6} columns={1} />
        ) : submissionsQuery.status === "error" ? (
          <LoadFailed variant="inline" what="the employees" onRetry={() => setListTick((t) => t + 1)} />
        ) : filtered.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-wt-text-muted">{search.trim() ? "No one matches." : "No one has a KPI submission yet."}</p>
        ) : (
          <>
            <ul className="divide-y divide-wt-border">
              {employeePages.pageItems.map((emp) => {
                const active = selected?.id === emp.id;
                return (
                  <li key={emp.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(emp)}
                      aria-current={active ? "true" : undefined}
                      className={cn("block w-full cursor-pointer px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand", active ? "bg-wt-brand-soft" : "hover:bg-wt-surface-2")}
                    >
                      <WithFace name={emp.name} who={personKey({ email: emp.email })} card={false}><span className="block truncate text-sm font-medium text-wt-text">{emp.name}</span>
                      <span className="block truncate text-xs text-wt-text-muted">{emp.emp_id ?? emp.email}</span></WithFace>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Pager {...employeePages} className="border-t border-wt-border px-3 py-2" />
          </>
        )}
      </aside>

      <div className="min-w-0">
        {selected ? (
          // Keyed by employee so switching remounts with a fresh loading state: otherwise the previous person's
          // numbers show under the new name until the next fetch lands.
          <EmployeeReport key={selected.id} employee={selected} />
        ) : (
          <EmptyState title="Choose someone" description="Pick a person from the list to see their all-time KPI summary and every review." />
        )}
      </div>
    </div>
  );
}
