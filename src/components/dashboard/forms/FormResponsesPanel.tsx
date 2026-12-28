"use client";

import { useState } from "react";
import { Bell, Download, Lock, LockOpen } from "lucide-react";

import { AnsweredPeople, PendingPeople } from "@/components/dashboard/forms/FormPeople";
import { FormResults } from "@/components/dashboard/forms/FormResults";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { FORM_COPY as COPY } from "@/constants/forms";
import { useExportFormCsv, useFormResponses, useRemindForm, useUpdateForm } from "@/hooks/forms/useForms";
import type { FormResponses } from "@/types/form";

type View = "results" | "people" | "pending";

function Footer({ data }: { data: FormResponses }) {
  const exportCsv = useExportFormCsv();
  const remind = useRemindForm();
  const update = useUpdateForm();
  const { form } = data;
  return (
    <>
      <Button variant="outline" disabled={exportCsv.isPending || data.responses.length === 0} onClick={() => exportCsv.mutate(form.id)}><Download aria-hidden /> {COPY.exportCsv}</Button>
      <Button variant="outline" disabled={remind.isPending || form.is_closed || data.pending.length === 0} onClick={() => remind.mutate(form.id)}><Bell aria-hidden /> {COPY.remind}</Button>
      <Button variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: form.id, payload: { is_closed: !form.is_closed } })}>
        {form.is_closed ? <LockOpen aria-hidden /> : <Lock aria-hidden />} {form.is_closed ? COPY.reopenForm : COPY.closeForm}
      </Button>
    </>
  );
}

/** What the sender sees: the results, who answered and who hasn't, with export, reminders and closing. */
export function FormResponsesPanel({ formId, onClose }: { formId: number; onClose: () => void }) {
  const query = useFormResponses(formId);
  // Which part is showing.
  const [view, setView] = useState<View>("results");
  const data = query.data;
  return (
    <SidePanel
      open
      width="xl"
      title={data?.form.title ?? COPY.results}
      description={data ? COPY.answeredOf(data.form.submitted_count ?? 0, data.form.recipient_count ?? 0) : undefined}
      onClose={onClose}
      footer={data ? <Footer data={data} /> : undefined}
    >
      {query.isLoading ? (
        <FormFieldsSkeleton rows={5} />
      ) : !data ? (
        <EmptyState title={COPY.responsesFailed} action={<Button variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
      ) : (
        <>
          <PageTabs
            aria-label={COPY.results}
            className="mb-4"
            value={view}
            onValueChange={(next) => setView(next as View)}
            items={[{ value: "results", label: COPY.results }, { value: "people", label: COPY.answeredTab(data.responses.length) }, { value: "pending", label: COPY.pendingTab(data.pending.length) }]}
          />
          {view === "people" ? (
            <AnsweredPeople responses={data.responses} questions={data.questions} />
          ) : view === "pending" ? (
            <PendingPeople people={data.pending} />
          ) : data.responses.length === 0 ? (
            <p className="text-sm text-wt-text-muted">{COPY.noAnswers}</p>
          ) : (
            <FormResults results={data.results} questions={data.questions} responses={data.responses} />
          )}
        </>
      )}
    </SidePanel>
  );
}
