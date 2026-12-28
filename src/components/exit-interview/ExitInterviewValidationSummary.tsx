"use client";

import { AlertCircle } from "lucide-react";
import { EXIT_SURVEY_COPY as COPY, missingAnswersLabel } from "@/constants/exitSurvey";
import type { FormField } from "@/types/exit-interview";
import { exitInterviewFieldAnchorId } from "@/components/exit-interview/ExitInterviewFormFields";

export type ExitInterviewMissingField = { key: string; label: string; message: string };

/**
 * Resolve validation errors to the questions they belong to, in form order, so the
 * summary reads top-to-bottom like the form. `other_field` errors roll up to their parent.
 */
export function collectExitInterviewMissingFields(
  fields: FormField[],
  errors: Record<string, string>
): ExitInterviewMissingField[] {
  const missing: ExitInterviewMissingField[] = [];
  for (const field of fields) {
    const message = errors[field.key] ?? (field.other_field ? errors[field.other_field] : undefined);
    if (!message) continue;
    missing.push({ key: field.key, label: field.label, message });
  }
  // Errors on keys with no matching field must still surface rather than be silently dropped.
  const known = new Set(fields.flatMap((f) => [f.key, f.other_field].filter(Boolean) as string[]));
  for (const [key, message] of Object.entries(errors)) {
    if (!known.has(key)) missing.push({ key, label: key, message });
  }
  return missing;
}

export function focusExitInterviewField(key: string): void {
  const el = document.getElementById(exitInterviewFieldAnchorId(key));
  if (!el) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  el.focus({ preventScroll: true });
}

/** Lists the questions still open, each a link to its place in the form. */
export function ExitInterviewValidationSummary({ missingFields }: { missingFields: ExitInterviewMissingField[] }) {
  if (!missingFields.length) return null;
  return (
    <div role="alert" className="rounded-md border border-wt-danger-line bg-wt-danger-soft p-4 text-sm">
      <p className="flex items-center gap-2 font-medium text-wt-danger">
        <AlertCircle className="size-4 shrink-0" aria-hidden />
        {missingAnswersLabel(missingFields.length)}
      </p>
      <ol className="mt-2 list-decimal pl-5 space-y-1.5 text-wt-text">
        {missingFields.map(({ key, label }) => (
          <li key={key}>
            <button type="button" onClick={() => focusExitInterviewField(key)} className="text-left underline underline-offset-2 hover:text-wt-brand">{label}</button>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-wt-text-muted">{COPY.jump}</p>
    </div>
  );
}
