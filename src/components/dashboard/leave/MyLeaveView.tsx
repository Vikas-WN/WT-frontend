"use client";

import { LeaveBalanceSummary } from "@/components/dashboard/leave/LeaveBalanceSummary";
import { LeaveHowItWorks } from "@/components/dashboard/leave/LeaveHowItWorks";
import { LeaveRequestForm } from "@/components/dashboard/leave/LeaveRequestForm";
import { MyLeaveRequestsView } from "@/components/dashboard/leave/MyLeaveRequestsView";
import { LEAVE_PAGE_COPY as COPY } from "@/constants/leavePage";
import { useJumpToHighlight } from "@/hooks/leave/useLeaveHighlight";
import { useLeavePlan } from "@/hooks/leave/useLeavePlan";
import type { MyLeave } from "@/hooks/leave/useMyLeavePage";
import { useClientPagination } from "@/hooks/useClientPagination";

type MyLeaveViewProps = { my: MyLeave; busy: boolean; highlightId: string; onViewCredits: () => void };

/** A person's own leave: the request with its effect beside it, then everything they asked for. */
export function MyLeaveView({ my, busy, highlightId, onViewCredits }: MyLeaveViewProps) {
  const { form } = my;
  const plan = useLeavePlan(form.values, Boolean(form.editingId));
  const pagination = useClientPagination(my.rows, { resetKeys: [my.sortId, my.range.from, my.range.to] });
  useJumpToHighlight(highlightId, my.rows, pagination);

  return (
    <>
      <div className="wt-surface-card grid lg:grid-cols-[minmax(0,1fr)_21rem]" data-request-form>
        <section aria-labelledby="leave-form-title" className="min-w-0 p-4 sm:p-5">
          <h2 id="leave-form-title" className="mb-4 text-base font-semibold text-wt-text">{form.editingId ? COPY.form.editTitle : COPY.form.title}</h2>
          <LeaveRequestForm model={form} plan={plan} busy={busy || form.rulesLoading} onViewCredits={onViewCredits} />
        </section>
        <aside className="space-y-4 border-t border-wt-border p-4 sm:p-5 lg:border-t-0 lg:border-l">
          <LeaveBalanceSummary enabled plan={plan} isCompOff={form.type === "COMP_OFF"} />
          <div className="border-t border-wt-border pt-4"><LeaveHowItWorks /></div>
        </aside>
      </div>
      <MyLeaveRequestsView
        rows={my.rows} loading={my.loading} failed={my.failed} onRetry={my.retry}
        sortId={my.sortId} onSortChange={my.setSortId}
        pagination={pagination} actionLoading={busy}
        onRefresh={my.refresh} onEdit={form.edit} onRevoke={my.removePending} onCancel={my.cancelApproved}
        fromDate={my.range.from} toDate={my.range.to} onRangeChange={(from, to) => my.setRange({ from, to })}
        highlightRequestId={highlightId} freshIds={my.freshIds}
      />
    </>
  );
}
