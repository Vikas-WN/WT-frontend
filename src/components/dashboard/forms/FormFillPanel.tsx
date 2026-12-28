"use client";

import { useState } from "react";

import { QuestionField } from "@/components/dashboard/forms/QuestionField";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { RequiredHint } from "@/components/ui/required-mark";
import { FORM_COPY as COPY } from "@/constants/forms";
import { useFormDetail, useSubmitForm } from "@/hooks/forms/useForms";
import type { AnswerValue, FormAnswers, FormDetail } from "@/types/form";
import { missingRequired } from "@/utils/formAnswers";

function LoadedForm({ detail, onClose }: { detail: FormDetail; onClose: () => void }) {
  const submit = useSubmitForm();
  const { form, questions } = detail;
  // The answers as typed, and whether to point out the ones that are missing.
  const [answers, setAnswers] = useState<FormAnswers>(detail.my_answers ?? {});
  const [showErrors, setShowErrors] = useState(false);
  const missing = missingRequired(questions, answers);
  const errors = showErrors ? missing : {};
  const set = (id: string) => (value: AnswerValue) => setAnswers((current) => ({ ...current, [id]: value }));

  const send = () => {
    if (Object.keys(missing).length > 0) setShowErrors(true);
    else submit.mutate({ id: form.id, answers }, { onSuccess: onClose });
  };

  return (
    <SidePanel
      open
      width="lg"
      title={form.title}
      description={[COPY.from(form.created_by.name), form.due_date ? COPY.dueOn(form.due_date) : null].filter(Boolean).join(" · ")}
      onClose={onClose}
      footer={
        form.is_closed ? undefined : (
          <>
            <Button variant="brand" disabled={submit.isPending} onClick={send}>{submit.isPending ? COPY.submitting : form.submitted ? COPY.update : COPY.submit}</Button>
            <Button variant="outline" disabled={submit.isPending} onClick={onClose}>{COPY.cancel}</Button>
            <RequiredHint className="ml-auto" />
          </>
        )
      }
    >
      <div className="space-y-6">
        {form.is_closed ? <EmptyState variant="inline" title={COPY.closedNotice} /> : null}
        {form.description ? <p className="whitespace-pre-wrap text-sm text-wt-text-muted">{form.description}</p> : null}
        {questions.map((question) => <QuestionField key={question.id} question={question} value={answers[question.id]} error={errors[question.id]} onChange={set(question.id)} />)}
      </div>
    </SidePanel>
  );
}

/** Fill in a form sent to me, or change my answers. */
export function FormFillPanel({ formId, onClose }: { formId: number; onClose: () => void }) {
  const detail = useFormDetail(formId);
  if (detail.data) return <LoadedForm detail={detail.data} onClose={onClose} />;
  return (
    <SidePanel open width="lg" title={detail.isLoading ? COPY.loading : COPY.loadFailed} onClose={onClose}>
      {detail.isLoading ? <FormFieldsSkeleton rows={5} /> : <EmptyState title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void detail.refetch()}>{COPY.retry}</Button>} />}
    </SidePanel>
  );
}
