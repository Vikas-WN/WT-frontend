"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useEffect, useState } from "react";

import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { EnrollmentStatusBadge } from "@/components/learning-development/EnrollmentStatusBadge";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { hrmsService } from "@/services/hrms.service";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { useClientPagination } from "@/hooks/useClientPagination";
import type { TeamTrainingCompletionRow } from "@/types/learning";
import { cn } from "@/lib/utils";

type Load<T> = { status: "loading" | "done" | "error"; data: T | null };

/** Local copy of the small async-fetch hook used across dashboard pages —
 *  kept file-local rather than shared (see HomePageClient's own copy). */
function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []): Load<T> {
  const [state, setState] = useState<Load<T>>({ status: "loading", data: null });
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const data = await fn();
        if (alive) setState({ status: "done", data });
      } catch {
        if (alive) setState({ status: "error", data: null });
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

export function TeamTrainingCompletionPanel() {
  const rows = useLoad<TeamTrainingCompletionRow[]>(
    () => hrmsService.getTeamTrainingCompletion().then((r) => r.data ?? []),
    []
  );

  const data = rows.data ?? [];
  const pages = useClientPagination(data);
  const overdueCount = data.filter((r) => r.is_overdue).length;

  return (
    <section aria-label="Team training completion" className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-wt-text">Team training completion</h2>
          <p className="mt-0.5 text-sm text-wt-text-muted">Your direct reports&apos; enrollments and mandatory deadlines.</p>
        </div>
        {overdueCount > 0 ? <WtStatusBadge tone="danger">{overdueCount} overdue</WtStatusBadge> : null}
      </div>

      {rows.status === "loading" ? (
        <TableRowsSkeleton rows={4} columns={5} />
      ) : rows.status === "error" ? (
        <EmptyState title="Couldn't load your team's trainings" description="Reload the page to try again." />
      ) : data.length === 0 ? (
        <EmptyState title="No enrollments yet" description="Your reports haven't enrolled in any trainings." />
      ) : (
        <div className="wt-list-workspace">
          <table aria-label="Team training completion" className="wt-stack-table w-full text-sm">
            <thead>
              <tr className="border-b border-wt-border">{["Person", "Training", "Status", "Progress", "Finish by"].map((heading) => <th key={heading} scope="col" className="px-4 py-2 text-left">{heading}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-wt-border">
              {pages.pageItems.map((row) => (
                <tr key={`${row.user_id}-${row.training_id}`}>
                  <td data-wide className="px-4 py-2 font-medium text-wt-text"><WithFace name={row.name} who={personKey({ userId: row.user_id })}>{row.name}</WithFace></td>
                  <td data-label="Training" className="px-4 py-2 text-wt-text">{row.training_name}{row.is_mandatory ? <span className="block text-xs text-wt-text-muted">Mandatory</span> : null}</td>
                  <td data-label="Status" className="px-4 py-2"><EnrollmentStatusBadge status={row.enrollment_status ?? "IN_PROGRESS"} /></td>
                  <td data-label="Progress" className="px-4 py-2 tabular-nums text-wt-text-muted">{row.progress_percent}%</td>
                  <td data-label="Finish by" className={cn("px-4 py-2 tabular-nums", row.is_overdue ? "font-medium text-wt-danger" : "text-wt-text-muted")}>{row.completion_deadline ?? "—"}{row.is_overdue ? ", overdue" : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="wt-data-pagination wt-flush">
            <ListPagination page={pages.page} totalPages={pages.totalPages} totalItems={pages.totalItems} rangeStart={pages.rangeStart} rangeEnd={pages.rangeEnd} pageSize={pages.pageSize} pageSizeOptions={pages.pageSizeOptions} onPageChange={pages.setPage} onPageSizeChange={pages.setPageSize} />
          </div>
        </div>
      )}
    </section>
  );
}
