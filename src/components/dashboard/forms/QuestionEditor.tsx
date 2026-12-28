"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

import { InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { CHOICE_TYPES, FORM_COPY as COPY, QUESTION_TYPE_OPTIONS } from "@/constants/forms";
import type { FormQuestion, QuestionType } from "@/types/form";
import { Checkbox } from "@/components/ui/checkbox";

/** One question in the builder: type, label, required, options (one per line), and move / delete. */
export function QuestionEditor({
  index,
  question,
  total,
  onChange,
  onMove,
  onRemove,
}: {
  index: number;
  question: FormQuestion;
  total: number;
  onChange: (next: FormQuestion) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  const isChoice = CHOICE_TYPES.includes(question.type);
  const iconButton = "inline-flex size-8 items-center justify-center rounded-md text-wt-text-muted transition-colors hover:bg-wt-surface-2 hover:text-wt-text disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <fieldset className="space-y-3 border-t border-wt-border pt-3">
      <legend className="sr-only">{COPY.question(index + 1)}</legend>
      <div className="flex items-center justify-between gap-2">
        <span aria-hidden className="text-sm font-semibold text-wt-text">{COPY.question(index + 1)}</span>
        <div className="flex items-center">
          <button type="button" className={iconButton} disabled={index === 0} onClick={() => onMove(-1)} aria-label={COPY.moveUp}>
            <ArrowUp className="size-4" />
          </button>
          <button type="button" className={iconButton} disabled={index === total - 1} onClick={() => onMove(1)} aria-label={COPY.moveDown}>
            <ArrowDown className="size-4" />
          </button>
          <button type="button" className={iconButton} onClick={onRemove} aria-label={COPY.deleteQuestion}>
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <InputField required label={COPY.questionLabel} value={question.label} onChange={(label) => onChange({ ...question, label })} placeholder={COPY.questionExample} />
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={COPY.answerType}
          value={question.type}
          options={QUESTION_TYPE_OPTIONS.map(({ value, label }) => ({ value, label }))}
          onChange={(value) => onChange({ ...question, type: value as QuestionType })}
          clearSelectionOnEmptyInput={false}
        />
        <label className="flex cursor-pointer items-center gap-2.5 self-end pb-2.5 text-sm text-wt-text">
          <Checkbox
            checked={question.required}
            onCheckedChange={(next) => onChange({ ...question, required: next === true })}
          />
          {COPY.required}
        </label>
      </div>
      {isChoice ? (
        <TextAreaField
          required
          label={COPY.options}
          value={question.options.join("\n")}
          onChange={(text) => onChange({ ...question, options: text.split("\n") })}
          rows={4}
          placeholder={"Small\nMedium\nLarge"}
        />
      ) : null}
    </fieldset>
  );
}
