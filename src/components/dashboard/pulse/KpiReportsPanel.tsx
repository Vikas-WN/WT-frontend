"use client";

import { useMemo, useState } from "react";
import { BarChart3, ChevronDown, ChevronRight, Search } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RatingsComparison } from "@/components/dashboard/pulse/admin/RatingsComparison";
import { SubmissionReviewSheet } from "@/components/dashboard/pulse/admin/SubmissionReviewSheet";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { ExportButtons } from "@/components/dashboard/pulse/admin/ExportButtons";
import { actorName } from "@/utils/pulse/actorName";
import type { PulseReport } from "@/utils/pulse/pulseExport";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { statusMeta } from "@/components/dashboard/pulse/shared/submissionStatus";
import { formatMonthLabel } from "@/utils/pulseMonth";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import { SummarySection } from "@/components/dashboard/pulse/employee/MyKpiSummaryPanel";
import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  WT_STICKY_TABLE_HEAD_CLASS,
  WtTable,
} from "@/components/dashboard/ui/wtTable";
import type { AllTimeKpiSummary, EmployeeSummary, MonthlySubmissionItem } from "@/types/kpi";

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
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="space-y-3 rounded-2xl border border-wt-border bg-wt-surface-1 p-3 shadow-[var(--wt-shadow-sm)] lg:sticky lg:top-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-wt-text-faint" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee…"
            className="pl-9"
          />
        </div>

        {submissionsQuery.status === "loading" ? (
          <SectionLoading label="" />
        ) : submissionsQuery.status === "error" ? (
          <LoadFailed variant="inline" what="the employees" onRetry={() => setListTick((t) => t + 1)} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No employees found"
            description="No one has a KPI submission yet."
            className="py-8"
          />
        ) : (
          <>
          <ul className="space-y-1">
            {employeePages.pageItems.map((emp) => (
              <li key={emp.id}>
                <button
                  type="button"
                  onClick={() => setSelected(emp)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    selected?.id === emp.id
                      ? "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]"
                      : "hover:bg-wt-surface-2"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{emp.name}</span>
                    <span className="block truncate text-xs text-wt-text-muted">
                      {emp.emp_id ?? emp.email}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-wt-text-faint" />
                </button>
              </li>
            ))}
          </ul>
          <Pager {...employeePages} className="border-t border-wt-border pt-2.5" />
          </>
        )}
      </div>

      <div className="min-w-0">
        {!selected ? (
          <EmptyState
            title="Pick an employee"
            description="Select someone from the list to see their all-time KPI summary and history."
            icon={<BarChart3 className="size-6" />}
            className="py-16"
          />
        ) : (
          // Keyed by employee so switching remounts with a fresh loading
          // state — otherwise the previous person's numbers show under the
          // new name until the next fetch lands.
          <EmployeeReport key={selected.id} employee={selected} />
        )}
      </div>
    </div>
  );
}

function EmployeeReport({ employee }: { employee: EmployeeSummary }) {
  const [reloadTick, setReloadTick] = useState(0);
  const summaryQuery = useLoad<AllTimeKpiSummary>(() => hrmsService.getUserKpiSummary(employee.id), [reloadTick]);
  const historyQuery = useLoad<MonthlySubmissionItem[]>(
    () => hrmsService.getUserMonthlySubmissions(employee.id, { submissionType: "EMPLOYEE_MONTHLY_SUBMISSION" }),
    [reloadTick]
  );
  const history = useMemo(
    () =>
      (historyQuery.data ?? [])
        .filter((row) => row.review_status !== "DRAFT")
        .sort((a, b) => b.month.localeCompare(a.month)),
    [historyQuery.data]
  );
  const breakdown = useMemo(
    () =>
      perItemBreakdown(history).sort((a, b) => {
        const gap = (i: BreakdownItem) => (i.self != null && i.manager != null ? Math.abs(i.manager - i.self) : -1);
        return gap(b) - gap(a);
      }),
    [history]
  );
  const [expanded, setExpanded] = useState<number | null>(null);
  const [reviewing, setReviewing] = useState<MonthlySubmissionItem | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-wt-text">{employee.name}</h3>
          <p className="text-xs text-wt-text-muted">{employee.emp_id ?? employee.email}</p>
        </div>
        <ExportButtons build={() => employeeReport(employee, history)} disabled={history.length === 0} />
      </div>

      {summaryQuery.status === "loading" ? (
        <SectionLoading label="" />
      ) : summaryQuery.status === "error" || !summaryQuery.data ? (
        <LoadFailed what="the summary" onRetry={() => setReloadTick((t) => t + 1)} />
      ) : summaryQuery.data.total_submissions === 0 ? (
        <EmptyState title="No submissions yet" className="py-8" />
      ) : (
        <SummarySection summary={summaryQuery.data} />
      )}

      {breakdown.length > 0 ? (
        <div>
          <h4 className="text-sm font-semibold text-wt-text">Rating by KPI and value</h4>
          <p className="mt-0.5 text-xs text-wt-text-muted">
            Each item&apos;s average across every submitted month, as the employee and the manager rated it. Biggest disagreements first.
          </p>
          <ScrollableTable maxHeightClass="max-h-[min(55vh,480px)]" className="mt-2">
            <WtTable>
              <TableHeader className={WT_STICKY_TABLE_HEAD_CLASS}>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Item</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead>Manager vs employee</TableHead>
                  <TableHead className="text-center">Months</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {breakdown.map((item) => {
                  const gap = item.self != null && item.manager != null ? item.manager - item.self : null;
                  return (
                    <TableRow key={item.key}>
                      <TableCell className="whitespace-normal">
                        <p className="text-wt-text">{item.label}</p>
                        <p className="text-xs text-wt-text-faint">{item.meta}</p>
                      </TableCell>
                      <TableCell>
                        <LevelPill score={item.self} short exact />
                      </TableCell>
                      <TableCell>
                        <LevelPill score={item.manager} short exact />
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-xs",
                          gap == null || Math.abs(gap) < 0.25
                            ? "text-wt-text-muted"
                            : gap > 0
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-amber-700 dark:text-amber-400"
                        )}
                      >
                        {gap == null
                          ? "—"
                          : Math.abs(gap) < 0.25
                            ? "In line"
                            : `${gap > 0 ? "Higher" : "Lower"} by ${Math.abs(gap) >= 0.75 ? "about a level" : Math.abs(gap) >= 0.5 ? "half a level" : "a little"} (${gap > 0 ? "+" : "−"}${Math.abs(gap).toFixed(2)})`}
                      </TableCell>
                      <TableCell className="text-center text-wt-text-muted">{item.count}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </WtTable>
          </ScrollableTable>
        </div>
      ) : null}

      <div>
        <h4 className="text-sm font-semibold text-wt-text">Submissions</h4>
        <div className="mt-3">
          {historyQuery.status === "loading" ? (
            <SectionLoading label="" />
          ) : historyQuery.status === "error" ? (
            <LoadFailed what="the history" onRetry={() => setReloadTick((t) => t + 1)} />
          ) : history.length === 0 ? (
            <EmptyState title="No submissions yet" className="py-8" />
          ) : (
            <div className="space-y-2">
              {history.map((row) => {
                const open = expanded === row.id;
                return (
                  <div key={row.id} className="rounded-xl border border-wt-border bg-wt-surface-1">
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : row.id)}
                      aria-expanded={open}
                      className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-wt-text">{formatMonthLabel(row.month)}</p>
                        <p className="text-xs text-wt-text-muted">{row.cycle_label}</p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <StatusPill status={row.review_status} />
                        {row.employee_rating_display ? (
                          <Badge variant="outline">Self: {row.employee_rating_display}</Badge>
                        ) : null}
                        {row.manager_rating_display ? (
                          <Badge variant="outline">Manager: {row.manager_rating_display}</Badge>
                        ) : null}
                        {row.final_score != null ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-wt-text-muted">
                            Final <LevelPill score={Number(row.final_score)} exact />
                          </span>
                        ) : null}
                        {row.admin_edits?.length ? <Badge variant="outline">Edited by HR</Badge> : null}
                        <ChevronDown
                          className={cn("size-4 text-wt-text-faint transition-transform", open && "rotate-180")}
                        />
                      </div>
                    </button>
                    {open ? (
                      <div className="space-y-4 border-t border-wt-border px-4 py-4">
                        <RatingsComparison submission={row} />
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <ReportNote
                            title={`Manager comments${row.manager_review?.reviewed_by ? ` · ${actorName(row.manager_review.reviewed_by_name, row.manager_review.reviewed_by)}` : ""}`}
                            text={row.manager_evaluation?.comments || row.manager_review?.comments}
                          />
                        </div>
                        {row.admin_review?.comments ? (
                          <ReportNote title="HR decision" text={row.admin_review.comments} />
                        ) : null}
                        <div className="flex justify-end">
                          <Button type="button" size="sm" variant="outline" onClick={() => setReviewing(row)}>
                            Open review
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {reviewing ? (
        <SubmissionReviewSheet
          submission={reviewing}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null);
            setReloadTick((t) => t + 1);
          }}
        />
      ) : null}
    </div>
  );
}

function ReportNote({ title, text }: { title: string; text?: string | null }) {
  return (
    <div>
      <p className="text-xs font-semibold text-wt-text-muted">{title}</p>
      <p className="mt-1 whitespace-pre-wrap rounded-lg border border-wt-border bg-wt-surface-2/40 p-2.5 text-sm text-wt-text">
        {text?.trim() || "—"}
      </p>
    </div>
  );
}

type BreakdownItem = {
  key: string;
  label: string;
  meta: string;
  self: number | null;
  manager: number | null;
  count: number;
};

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Every KPI/value rated in any cycle, with the employee's and manager's
 *  average rating across those cycles. */
function perItemBreakdown(rows: MonthlySubmissionItem[]): BreakdownItem[] {
  const items = new Map<string, { label: string; meta: string; self: number[]; manager: number[]; cycles: Set<number> }>();
  const touch = (key: string, label: string, meta: string) => {
    let item = items.get(key);
    if (!item) {
      item = { label, meta, self: [], manager: [], cycles: new Set() };
      items.set(key, item);
    }
    return item;
  };
  for (const row of rows) {
    const selfKpi = new Map(row.kpi_ratings.map((r) => [r.kpi_id, r.rating]));
    const selfValue = new Map(row.value_ratings.map((r) => [r.value_id, r.rating]));
    for (const k of row.kpi_details) {
      const item = touch(`k${k.id}`, k.kpi_name, [k.parameter, "KPI"].filter(Boolean).join(" · "));
      const self = selfKpi.get(k.id);
      const mgr = row.manager_evaluation?.kpi_ratings[String(k.id)];
      if (self != null) item.self.push(self);
      if (mgr != null) item.manager.push(mgr);
      if (self != null || mgr != null) item.cycles.add(row.id);
    }
    for (const v of row.value_details) {
      const item = touch(`v${v.id}`, v.name, "Value");
      const self = selfValue.get(v.id);
      const mgr = row.manager_evaluation?.value_ratings[String(v.id)];
      if (self != null) item.self.push(self);
      if (mgr != null) item.manager.push(mgr);
      if (self != null || mgr != null) item.cycles.add(row.id);
    }
  }
  return Array.from(items.entries())
    .filter(([, i]) => i.cycles.size > 0)
    .map(([key, i]) => ({ key, label: i.label, meta: i.meta, self: avg(i.self), manager: avg(i.manager), count: i.cycles.size }));
}

/** An employee's KPI report: one section per month, each KPI and value with both ratings, plus the month's status
 *  and final score. Branded PDF or Excel (see utils/pulse/pulseExport). */
function employeeReport(employee: EmployeeSummary, rows: MonthlySubmissionItem[]): PulseReport {
  const level = (n: number | undefined) => (n ? pulseRatingLabel(n) : "");
  return {
    title: `KPI report · ${employee.name}`,
    subtitle: [employee.emp_id, `${rows.length} ${rows.length === 1 ? "month" : "months"}`].filter(Boolean).join(" · "),
    fileName: `kpi-report-${employee.emp_id || employee.name}`,
    sections: rows.map((row) => {
      const selfKpi = new Map(row.kpi_ratings.map((r) => [r.kpi_id, r.rating]));
      const selfValue = new Map(row.value_ratings.map((r) => [r.value_id, r.rating]));
      return {
        title: `${formatMonthLabel(row.month)}`,
        summary: [
          ["Status", row.review_status ? statusMeta(row.review_status).label : ""],
          ["Final score", row.final_score != null ? String(row.final_score) : "—"],
          ["HR corrections", String(row.admin_edits?.length ?? 0)],
        ],
        columns: [
          { label: "Type", width: 0.6 },
          { label: "Item", width: 2.4 },
          { label: "Parameter / theme", width: 1.4 },
          { label: "Weight %", width: 0.7, align: "right" },
          { label: "Employee", width: 1.2 },
          { label: "Manager", width: 1.2 },
        ],
        rows: [
          ...row.kpi_details.map((k) => [
            "KPI",
            k.kpi_name,
            k.parameter ?? "",
            String(k.weightage),
            level(selfKpi.get(k.id)),
            level(row.manager_evaluation?.kpi_ratings[String(k.id)]),
          ]),
          ...row.value_details.map((v) => [
            "Value",
            v.name,
            v.evaluation_criteria ?? "",
            "",
            level(selfValue.get(v.id)),
            level(row.manager_evaluation?.value_ratings[String(v.id)]),
          ]),
        ],
      };
    }),
  };
}
