"use client";

import { FileText } from "lucide-react";

import { endpoints } from "@/api/endpoints";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { EXPENSE_DETAIL_COPY as COPY, EXPENSE_EVENT_LABEL, EXPENSE_STATUS } from "@/constants/expenses";
import type { ExpenseClaim, ExpenseItem } from "@/types/expense";
import { formatApiDateDisplay, formatApiDateTimeDisplay } from "@/utils/apiDate";
import { formatRupees } from "@/utils/expenses";

const HEADING_CLASS = "text-sm font-semibold text-wt-text";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-wt-text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-wt-text [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}

function ItemRow({ claimId, item }: { claimId: number; item: ExpenseItem }) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3">
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium text-wt-text [overflow-wrap:anywhere]">{item.description}</p>
        <p className="mt-0.5 text-wt-text-muted">{item.category_label} · {formatApiDateDisplay(item.expense_date)}</p>
        <a href={endpoints.expenses.receipt(claimId, item.id)} target="_blank" rel="noopener noreferrer" aria-label={COPY.openReceipt(item.receipt_name)}
          className="mt-1 inline-flex max-w-full items-center gap-1.5 text-wt-brand hover:underline">
          <FileText className="size-4 shrink-0" aria-hidden /> <span className="truncate">{item.receipt_name}</span>
        </a>
        {item.possible_duplicate ? (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-wt-text-muted">
            <WtStatusBadge tone="warning">{COPY.duplicate}</WtStatusBadge> {COPY.duplicateHint}
          </div>
        ) : null}
      </div>
      <p className="text-sm font-semibold tabular-nums text-wt-text">{formatRupees(item.amount)}</p>
    </li>
  );
}

/** Everything a manager or Finance needs to decide: who, how much, each receipt, and what happened so far. */
export function ExpenseClaimBody({ claim }: { claim: ExpenseClaim }) {
  const status = EXPENSE_STATUS[claim.status];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-3xl font-semibold tabular-nums tracking-tight text-wt-text">{formatRupees(claim.total)}</p>
        <WtStatusBadge tone={status.tone}>{status.label}</WtStatusBadge>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">
        <Fact label={COPY.from} value={claim.claimant_emp_id ? `${claim.claimant_name} (${claim.claimant_emp_id})` : claim.claimant_name} />
        <Fact label={COPY.manager} value={claim.manager_name} />
        {claim.payment_reference ? <Fact label={COPY.payment} value={claim.payment_reference} /> : null}
        {claim.paid_on ? <Fact label={COPY.paidOn} value={formatApiDateDisplay(claim.paid_on)} /> : null}
      </dl>
      {claim.note ? <Fact label={COPY.note} value={claim.note} /> : null}
      <section>
        <h3 className={HEADING_CLASS}>{COPY.expenses}</h3>
        <ul className="mt-1 divide-y divide-wt-border">
          {claim.items.map((item) => <ItemRow key={item.id} claimId={claim.id} item={item} />)}
        </ul>
      </section>
      <section>
        <h3 className={HEADING_CLASS}>{COPY.history}</h3>
        <ol className="mt-3 space-y-3 border-l border-wt-border pl-4">
          {claim.events.map((event, index) => (
            <li key={`${event.at}-${index}`} className="relative text-sm before:absolute before:-left-[21px] before:top-1.5 before:size-2 before:rounded-full before:bg-wt-brand">
              <p className="text-wt-text"><span className="font-medium">{EXPENSE_EVENT_LABEL[event.action]}</span> · {event.actor_name}</p>
              <p className="text-xs text-wt-text-muted">{formatApiDateTimeDisplay(event.at)}</p>
              {event.comment ? <p className="mt-1 text-wt-text-muted [overflow-wrap:anywhere]">{event.comment}</p> : null}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
