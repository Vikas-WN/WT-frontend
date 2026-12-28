"use client";

import { useState } from "react";

import { ExitInterviewFormFields } from "@/components/exit-interview/ExitInterviewFormFields";
import { collectExitInterviewMissingFields, ExitInterviewValidationSummary, focusExitInterviewField } from "@/components/exit-interview/ExitInterviewValidationSummary";
import { Button } from "@/components/ui/button";
import { RequiredHint } from "@/components/ui/required-mark";
import { EXIT_SURVEY_COPY as COPY } from "@/constants/exitSurvey";
import type { ExitInterviewFormDefinition } from "@/types/exit-interview";
import { initialFormAnswers, isReadonlyField, validateExitInterviewAnswers } from "@/utils/exitInterview";

function Progress({ done, total }: { done: number; total: number }) {
  return (
    <div className="sticky top-0 z-10 -mx-4 border-b border-wt-border bg-wt-surface-1 px-4 py-3 sm:-mx-6 sm:px-6">
      <p className="text-xs tabular-nums text-wt-text-muted">{done} of {total} questions answered</p>
      <progress aria-label={COPY.progress} value={done} max={total} className="mt-1.5 block h-1 w-full overflow-hidden rounded-sm appearance-none bg-wt-surface-2 [&::-moz-progress-bar]:bg-wt-brand [&::-webkit-progress-bar]:bg-wt-surface-2 [&::-webkit-progress-value]:bg-wt-brand" />
    </div>
  );
}

interface ExitSurveyFormProps {
  form: ExitInterviewFormDefinition;
  /** Answers known beforehand, such as the person's manager. */
  prefilled?: Record<string, unknown>;
  submitting: boolean;
  error?: string | null;
  managersAsText?: boolean;
  onSubmit: (answers: Record<string, unknown>) => void;
}

/** The exit survey itself, the same for the signed-in page and the emailed link. */
export function ExitSurveyForm({ form, prefilled, submitting, error, managersAsText = false, onSubmit }: ExitSurveyFormProps) {
  // The answers, which questions were touched, and what is wrong after a first try to submit.
  const [answers, setAnswers] = useState<Record<string, unknown>>(() => ({ ...initialFormAnswers(form), ...prefilled }));
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const questions = form.fields.filter((field) => !isReadonlyField(field));
  // A scale always has a value, so it counts only once the person chose one.
  const answered = questions.filter(({ key, widget }) => {
    if (widget === "scale_1_10") return touched.has(key);
    const value = answers[key];
    return Array.isArray(value) ? value.length > 0 : Boolean(String(value ?? "").trim());
  }).length;

  const change = (key: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setTouched((prev) => new Set(prev).add(key));
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([name]) => name !== key)));
  };

  const submit = () => {
    const found = validateExitInterviewAnswers(form, answers);
    setErrors(found);
    const missing = collectExitInterviewMissingFields(form.fields, found);
    if (!missing.length) return onSubmit(answers);
    focusExitInterviewField(missing[0].key);
  };

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); submit(); }}>
      <Progress done={answered} total={questions.length} />
      <div className="pt-5"><ExitInterviewFormFields fields={questions} answers={answers} errors={errors} onChange={change} disabled={submitting} managersAsText={managersAsText} /></div>
      <ExitInterviewValidationSummary missingFields={collectExitInterviewMissingFields(form.fields, errors)} />
      {error ? <p role="alert" className="mt-4 text-sm text-wt-danger">{error}</p> : null}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <RequiredHint />
        <Button type="submit" className="ml-auto" disabled={submitting}>{submitting ? COPY.submitting : COPY.submit}</Button>
      </div>
    </form>
  );
}
