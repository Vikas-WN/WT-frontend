"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { FileText } from "lucide-react";

import { endpoints } from "@/api/endpoints";
import { ActivityTimeline, type TimelineEntry } from "@/components/dashboard/ui/ActivityTimeline";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { EXPENSE_DETAIL_COPY as COPY, EXPENSE_EVENT_LABEL, EXPENSE_EVENT_TONE, EXPENSE_STATUS } from "@/constants/expenses";
import type { ExpenseClaim, ExpenseItem } from "@/types/expense";
import { formatApiDateDisplay, formatApiDateTimeDisplay } from "@/utils/apiDate";
import { formatRupees } from "@/utils/expenses";

const HEADING_CLASS = "text-sm font-semibold text-wt-text";

function ItemRow({ claimId, item }: { claimId: number; item: ExpenseItem }) {
  return (
    <li className="py-2.5 text-sm">
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 font-medium text-wt-text [overflow-wrap:anywhere]">{item.description}</p>
        <p className="shrink-0 font-medium tabular-nums text-wt-text">{formatRupees(item.amount)}</p>
      </div>
      <p className="mt-0.5 text-wt-text-muted">{item.category_label} · {formatApiDateDisplay(item.expense_date)}</p>
      <a href={endpoints.expenses.receipt(claimId, item.id)} target="_blank" rel="noopener noreferrer" aria-label={COPY.openReceipt(item.receipt_name)}
        className="mt-1 inline-flex min-h-6 max-w-full items-center gap-1.5 text-wt-brand hover:underline">
        <FileText className="size-4 shrink-0" aria-hidden /> <span className="truncate">{item.receipt_name}</span>
      </a>
      {item.possible_duplicate ? (
        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-wt-text-muted">
          <WtStatusBadge tone="warning">{COPY.duplicate}</WtStatusBadge> {COPY.duplicateHint}
        </p>
      ) : null}
    </li>
  );
}

function historyOf(claim: ExpenseClaim): TimelineEntry[] {
  return claim.events.map((event, index) => ({
    id: `${event.at}-${index}`,
    title: EXPENSE_EVENT_LABEL[event.action],
    when: formatApiDateTimeDisplay(event.at),
    tone: EXPENSE_EVENT_TONE[event.action],
    detail: (
      <>
        {event.actor_name}
        {event.comment ? <p className="mt-0.5 text-wt-text [overflow-wrap:anywhere]">{event.comment}</p> : null}
      </>
    ),
  }));
}

/** Everything a manager or Finance needs to decide: who, how much, each receipt, and what happened so far. */
export function ExpenseClaimBody({ claim }: { claim: ExpenseClaim }) {
  const status = EXPENSE_STATUS[claim.status];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-2xl font-semibold tabular-nums text-wt-text">{formatRupees(claim.total)}</p>
        <WtStatusBadge tone={status.tone}>{status.label}</WtStatusBadge>
      </div>
      <DetailList
        items={[
          { label: COPY.from, value: <WithFace name={claim.claimant_name} who={personKey({ empId: claim.claimant_emp_id })} size="xs">{claim.claimant_emp_id ? `${claim.claimant_name} (${claim.claimant_emp_id})` : claim.claimant_name}</WithFace> },
          { label: COPY.manager, value: claim.manager_name },
          ...(claim.payment_reference ? [{ label: COPY.payment, value: claim.payment_reference }] : []),
          ...(claim.paid_on ? [{ label: COPY.paidOn, value: formatApiDateDisplay(claim.paid_on) }] : []),
          ...(claim.note ? [{ label: COPY.note, value: claim.note, wide: true }] : []),
        ]}
      />
      <section className="border-t border-wt-border pt-4">
        <h3 className={HEADING_CLASS}>{COPY.expenses}</h3>
        <ul className="divide-y divide-wt-border">
          {claim.items.map((item) => <ItemRow key={item.id} claimId={claim.id} item={item} />)}
        </ul>
      </section>
      <section className="border-t border-wt-border pt-4">
        <h3 className={HEADING_CLASS}>{COPY.history}</h3>
        <ActivityTimeline className="mt-3" label={COPY.history} entries={historyOf(claim)} />
      </section>
    </div>
  );
}
