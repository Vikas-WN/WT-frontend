"use client";

import type { ReactNode } from "react";

import { ReachMeter } from "@/components/audience/ReachMeter";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { FORM_CATEGORY_OPTIONS, categoryLabel } from "@/constants/contentCategories";
import { FORM_COPY as COPY } from "@/constants/forms";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import { cn } from "@/lib/utils";
import type { FormSummary } from "@/types/form";
import { formatApiDateDisplay } from "@/utils/apiDate";

interface FormTableProps {
  items: FormSummary[];
  /** "mine" shows what is asked of me; "sent" shows how many have answered. */
  mode: "mine" | "sent";
  onOpen: (id: number) => void;
}

function Status({ form, mode }: { form: FormSummary; mode: FormTableProps["mode"] }) {
  if (mode === "mine" && form.submitted) return <WtStatusBadge tone="success">{COPY.done}</WtStatusBadge>;
  if (form.is_closed) return <WtStatusBadge>{COPY.closed}</WtStatusBadge>;
  if (form.overdue) return <WtStatusBadge tone="danger">{COPY.overdue}</WtStatusBadge>;
  if (mode === "sent") return <WtStatusBadge tone="info">{COPY.collecting}</WtStatusBadge>;
  return <WtStatusBadge tone="warning">{COPY.toDo}</WtStatusBadge>;
}

function actionOf(form: FormSummary, mode: FormTableProps["mode"]) {
  if (mode === "sent") return COPY.results;
  if (form.is_closed) return COPY.view;
  return form.submitted ? COPY.edit : COPY.fill;
}

function OpenButton({ form, mode, onOpen }: Omit<FormTableProps, "items"> & { form: FormSummary }) {
  const action = actionOf(form, mode);
  const waiting = mode === "mine" && !form.submitted && !form.is_closed;
  return <Button variant={waiting ? "outline" : "ghost"} size="sm" aria-label={COPY.openForm(action, form.title)} onClick={(event) => { event.stopPropagation(); onOpen(form.id); }}>{action}</Button>;
}

const answered = (form: FormSummary): ReactNode => <ReachMeter label={COPY.columns.answered} done={form.submitted_count ?? 0} total={form.recipient_count ?? 0} />;
const about = (form: FormSummary, mode: FormTableProps["mode"]) =>
  [mode === "mine" ? COPY.from(form.created_by.name) : COPY.questions(form.question_count), form.category === "OTHER" ? null : categoryLabel(FORM_CATEGORY_OPTIONS, form.category)].filter(Boolean).join(" · ");

/** One line per form: what it is, when it is due, where it stands, and the next step. */
export function FormTable({ items, mode, onOpen }: FormTableProps) {
  const compact = useCompactViewport();
  if (compact) {
    return (
      <ul className="wt-flush divide-y divide-wt-border">
        {items.map((form) => (
          <li key={form.id} className="px-4 py-3 text-sm">
            <div className="flex items-start justify-between gap-3"><span className="min-w-0 break-words font-medium text-wt-text">{form.title}</span><Status form={form} mode={mode} /></div>
            <p className="mt-0.5 text-xs text-wt-text-muted">{about(form, mode)}{form.due_date ? ` · ${COPY.dueOn(form.due_date)}` : ""}</p>
            <div className="mt-2 flex items-center justify-between gap-3">{mode === "sent" ? answered(form) : null}<OpenButton form={form} mode={mode} onOpen={onOpen} /></div>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="wt-flush w-full overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.form}</TableHead>
            <TableHead>{COPY.columns.due}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            {mode === "sent" ? <TableHead>{COPY.columns.answered}</TableHead> : null}
            <TableHead className="w-32"><span className="sr-only">{COPY.columns.action}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((form) => (
            <TableRow key={form.id} className="cursor-pointer" onClick={() => onOpen(form.id)}>
              <TableCell className="max-w-[28rem]"><span title={form.title} className="block truncate font-medium text-wt-text">{form.title}</span><span className="block truncate text-xs text-wt-text-muted">{about(form, mode)}</span></TableCell>
              <TableCell className={cn("whitespace-nowrap tabular-nums", form.overdue ? "text-wt-danger" : "text-wt-text-muted")}>{form.due_date ? formatApiDateDisplay(form.due_date) : COPY.noDue}</TableCell>
              <TableCell><Status form={form} mode={mode} /></TableCell>
              {mode === "sent" ? <TableCell>{answered(form)}</TableCell> : null}
              <TableCell className="py-1 text-right"><OpenButton form={form} mode={mode} onOpen={onOpen} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
