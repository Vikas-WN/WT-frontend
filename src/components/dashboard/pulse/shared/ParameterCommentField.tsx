"use client";

import { CheckCircle2, MessageSquareText } from "lucide-react";

import { PULSE_COPY } from "@/constants/pulseCopy";
import { MAX_ITEM_COMMENT_LENGTH_UI } from "@/constants/pulse";
import { cn } from "@/lib/utils";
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
      className={cn(
        "scroll-mt-24 rounded-2xl border bg-wt-surface-1 p-4 shadow-sm sm:p-5",
        done ? "border-emerald-500/30" : "border-[var(--wt-brand)]/30"
      )}
    >
      <div className="mb-1 flex items-start justify-between gap-3">
        <h3 id={`${id}-title`} className="flex min-w-0 items-center gap-2 text-[0.9375rem] font-semibold text-wt-text">
          <MessageSquareText className="size-4 shrink-0 text-[var(--wt-brand)]" aria-hidden />
          <span className="[overflow-wrap:anywhere]">{PULSE_COPY.parameterCommentTitle(parameter)}</span>
        </h3>
        {done ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" aria-label={PULSE_COPY.parameterCommentDone} /> : null}
      </div>
      <p className="mb-3 text-xs leading-relaxed text-wt-text-muted">{PULSE_COPY.parameterCommentHint}</p>
      {employeeComment !== undefined ? (
        <div className="mb-3 rounded-xl bg-wt-surface-2/70 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-wt-text-faint">
            {PULSE_COPY.parameterCommentEmployeeLabel(employeeFirstName ?? "Employee")}
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-wt-text-muted [overflow-wrap:anywhere]">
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
        className="field-sizing-content min-h-24 w-full resize-y rounded-xl border border-wt-border bg-wt-surface-2/50 px-3.5 py-2.5 text-sm text-wt-text placeholder:text-wt-text-faint transition-colors focus:border-[var(--wt-brand)]/60 focus:bg-wt-surface-1 focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/25 disabled:opacity-60"
      />
      <p className="mt-1.5 flex justify-end text-xs tabular-nums" aria-live="polite">
        <span className={done ? "text-wt-text-faint" : "text-amber-700 dark:text-amber-400"}>
          {done ? `${value.length}/${MAX_ITEM_COMMENT_LENGTH_UI}` : PULSE_COPY.parameterCommentMore(missing)}
        </span>
      </p>
    </section>
  );
}
