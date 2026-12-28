"use client";

import { type ComponentProps, useEffect, useRef } from "react";
import { HrReviewNoticeBanner } from "@/components/hr-review/HrReviewNoticeBanner";
import { MyLeaveRequestsView } from "@/components/dashboard/leave/MyLeaveRequestsView";
import { WfhApplyForm } from "@/components/dashboard/wfh/WfhApplyForm";
import { WfhWeek } from "@/components/dashboard/wfh/WfhWeek";
import { Button } from "@/components/ui/button";
import { WFH_COPY as COPY } from "@/constants/wfhRequest";
import type { WfhRequestActions } from "@/hooks/wfh/useWfhRequestActions";

type HistoryProps = ComponentProps<typeof MyLeaveRequestsView>;

interface WfhRequestSectionProps {
  showHrReviewNotice: boolean;
  /** An older link to the history tab: start at the list. */
  listFirst: boolean;
  actions: WfhRequestActions;
  /** The apply form, minus the handlers this section wires from `actions`. */
  form: Omit<ComponentProps<typeof WfhApplyForm>, "onSubmit" | "onCancelEdit">;
  /** The history list, minus the handlers this section wires from `actions`. */
  history: Omit<HistoryProps, "onEdit" | "onRevoke" | "onCancel" | "onRefresh" | "actionLoading">;
  onOpenException: () => void;
}

/** Ask for a day at home, with its week and the rule beside it, and see every earlier request below. */
export function WfhRequestSection({ showHrReviewNotice, listFirst, actions, form, history, onOpenException }: WfhRequestSectionProps) {
  const listRef = useRef<HTMLDivElement>(null);
  // Side effect: scrolls once, for a link that asks for the list.
  useEffect(() => {
    if (listFirst) listRef.current?.scrollIntoView({ block: "start" });
  }, [listFirst]);

  return (
    <>
      {showHrReviewNotice ? <HrReviewNoticeBanner /> : null}
      <div className="wt-surface-card grid lg:grid-cols-[minmax(0,1fr)_21rem]" data-request-form>
        <section aria-labelledby="wfh-form-title" className="min-w-0 p-4 sm:p-5">
          <h2 id="wfh-form-title" className="mb-4 text-base font-semibold text-wt-text">{form.editing ? COPY.editTitle : COPY.formTitle}</h2>
          <WfhApplyForm {...form} onSubmit={actions.submit} onCancelEdit={actions.cancelEdit} />
        </section>
        <aside className="space-y-4 border-t border-wt-border p-4 sm:p-5 lg:border-t-0 lg:border-l">
          <section aria-labelledby="wfh-week-title">
            <h3 id="wfh-week-title" className="mb-1 text-sm font-semibold text-wt-text">{COPY.weekTitle}</h3>
            <WfhWeek date={form.form.request_from_date} halfDay={form.form.is_half_day} />
          </section>
          <section aria-labelledby="wfh-exception-heading" className="space-y-2 border-t border-wt-border pt-4">
            <h3 id="wfh-exception-heading" className="text-sm font-semibold text-wt-text">{COPY.exceptionTitle}</h3>
            <p className="text-sm text-wt-text-muted">{COPY.weeklyLimitHint}</p>
            <Button type="button" variant="outline" size="sm" onClick={onOpenException}>{COPY.exceptionLink}</Button>
          </section>
        </aside>
      </div>
      <div ref={listRef} className="scroll-mt-4">
        <MyLeaveRequestsView {...history} actionLoading={form.busy} onRefresh={actions.refresh} onEdit={actions.editRow} onRevoke={actions.revokeRow} onCancel={actions.cancelRow} />
      </div>
    </>
  );
}
