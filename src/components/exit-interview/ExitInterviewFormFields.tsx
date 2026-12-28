"use client";

import { ExitInterviewReportingManagersSelector } from "@/components/exit-interview/ExitInterviewReportingManagersSelector";
import { MultiChoice, ScaleChoice, SingleChoice } from "@/components/exit-interview/ExitQuestionControls";
import { Input } from "@/components/ui/input";
import { RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { EXIT_SURVEY_COPY as COPY } from "@/constants/exitSurvey";
import type { FormField } from "@/types/exit-interview";
import { textareaPlaceholder } from "@/utils/exitInterview";

/** Lets the summary of missing answers go straight to a question. */
export function exitInterviewFieldAnchorId(key: string): string {
  return `exit-survey-field-${key}`;
}

interface QuestionProps {
  field: FormField;
  answers: Record<string, unknown>;
  errors: Record<string, string>;
  onChange: (key: string, value: unknown) => void;
  disabled: boolean;
  /** The public page can't look people up, so managers are typed in there. */
  managersAsText: boolean;
}

function Answer({ field, answers, onChange, disabled, managersAsText, labelId }: Omit<QuestionProps, "errors"> & { labelId: string }) {
  const { key, widget } = field;
  const set = (value: unknown) => onChange(key, value);
  const text = String(answers[key] ?? "");
  if (key === "reporting_managers" && !managersAsText) return <ExitInterviewReportingManagersSelector value={text} onChange={set} disabled={disabled} labelId={labelId} />;
  if (key === "reporting_managers") return <Textarea aria-labelledby={labelId} className="min-h-[4.5rem]" value={text} placeholder={COPY.managersHint} disabled={disabled} onChange={(event) => set(event.target.value)} />;

  switch (widget) {
    case "multi_select":
      return <MultiChoice field={field} value={(answers[key] as string[]) ?? []} onChange={set} disabled={disabled} />;
    case "single_select":
      return <SingleChoice field={field} value={text} onChange={set} disabled={disabled} labelId={labelId} />;
    case "scale_1_10":
      return <ScaleChoice field={field} value={Number(answers[key] ?? field.min ?? 5)} onChange={set} disabled={disabled} />;
    case "textarea":
      return <Textarea aria-labelledby={labelId} className="min-h-24" value={text} placeholder={textareaPlaceholder(field)} disabled={disabled} onChange={(event) => set(event.target.value)} />;
    default:
      return null;
  }
}

function Question(props: QuestionProps) {
  const { field, answers, errors, onChange, disabled } = props;
  const { key, other_field: other } = field;
  const labelId = `${exitInterviewFieldAnchorId(key)}-label`;
  const messages = [errors[key], other ? errors[other] : undefined].filter(Boolean);
  const asksOther = field.widget === "multi_select" && Boolean(other) && ((answers[key] as string[]) ?? []).includes("OTHER");

  return (
    <div id={exitInterviewFieldAnchorId(key)} role="group" aria-labelledby={labelId} tabIndex={-1} className="scroll-mt-24 border-t border-wt-border py-5 outline-none first:border-t-0 first:pt-0">
      <p id={labelId} className="mb-3 text-sm font-semibold text-wt-text">
        {field.label} {field.required ? <RequiredMark /> : null}
      </p>
      <Answer {...props} labelId={labelId} />
      {asksOther && other ? (
        <label className="mt-3 block max-w-md space-y-1 text-sm text-wt-text-muted">
          <span>{COPY.specify}</span>
          <Input value={String(answers[other] ?? "")} disabled={disabled} onChange={(event) => onChange(other, event.target.value)} />
        </label>
      ) : null}
      {messages.map((message) => <p key={message} role="alert" className="mt-2 text-sm text-wt-danger">{message}</p>)}
    </div>
  );
}

/** The questions in one column, parted by hairlines. */
export function ExitInterviewFormFields({ fields, ...rest }: Omit<QuestionProps, "field"> & { fields: FormField[] }) {
  return <div>{fields.map((field) => <Question key={field.key} field={field} {...rest} />)}</div>;
}
