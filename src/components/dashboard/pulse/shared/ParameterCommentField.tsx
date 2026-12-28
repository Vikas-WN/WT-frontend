"use client";

import { CheckCircle2 } from "lucide-react";

import { ANSWER_FIELD_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { MAX_ITEM_COMMENT_LENGTH_UI } from "@/constants/pulse";
import { MIN_PARAMETER_COMMENT, isParameterCommentDone, reasonLength } from "@/utils/pulseChecklist";

/** The overall comment on one KPI parameter, at the end of that parameter's screen: the employee's own on the self
 *  review; on the manager's review, the employee's (read-only) above the manager's own. Required, 20+ characters. */
export function ParameterCommentField({
  parameter,
  value,
  onChange,
  disabled = false,
  employeeComment,
  employeeFirstName,
}: {
  parameter: string;
  value: string;
  onChange: (comment: string) => void;
  disabled?: boolean;
  /** Manager's review only: what the employee wrote for this parameter. */
  employeeComment?: string | null;
  employeeFirstName?: string;
}) {
  const done = isParameterCommentDone(value);
  const missing = MIN_PARAMETER_COMMENT - reasonLength(value);
  const id = `pulse-parameter-${parameter.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 px-4 py-3.5"
    >
      <div className="mb-1 flex items-start justify-between gap-3">
        <h3 id={`${id}-title`} className="min-w-0 text-sm font-semibold text-wt-text">
          <span className="[overflow-wrap:anywhere]">{PULSE_COPY.parameterCommentTitle(parameter)}</span>
        </h3>
        {done ? <CheckCircle2 className="size-4 shrink-0 text-wt-success" aria-label={PULSE_COPY.parameterCommentDone} /> : null}
      </div>
      <p className="mb-3 text-xs text-wt-text-muted">{PULSE_COPY.parameterCommentHint}</p>
      {employeeComment !== undefined ? (
        <div className="mb-3">
          <p className="text-xs font-medium text-wt-text-muted">
            {PULSE_COPY.parameterCommentEmployeeLabel(employeeFirstName ?? "Employee")}
          </p>
          <p className="whitespace-pre-wrap text-sm text-wt-text-muted [overflow-wrap:anywhere]">
            {employeeComment?.trim() || PULSE_COPY.parameterCommentEmployeeNone}
          </p>
        </div>
      ) : null}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        rows={3}
        maxLength={MAX_ITEM_COMMENT_LENGTH_UI}
        placeholder={PULSE_COPY.parameterCommentPlaceholder(parameter)}
        aria-label={PULSE_COPY.parameterCommentTitle(parameter)}
        aria-required
        aria-invalid={!done}
        className={ANSWER_FIELD_CLASS}
      />
      <p className="mt-1.5 flex justify-end text-xs tabular-nums" aria-live="polite">
        <span className={done ? "text-wt-text-muted" : "text-wt-warning"}>
          {done ? `${value.length}/${MAX_ITEM_COMMENT_LENGTH_UI}` : PULSE_COPY.parameterCommentMore(missing)}
        </span>
      </p>
    </section>
  );
}
