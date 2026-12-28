"use client";

import { Checkbox } from "@/components/ui/checkbox";

type CheckboxFieldProps = { id: string; label: string; hint?: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void };

/** One choice with its words as the click target. */
export function CheckboxField({ id, label, hint, checked, disabled, onChange }: CheckboxFieldProps) {
  return (
    <div className="flex min-h-7 items-start gap-2.5 text-sm">
      <Checkbox id={id} className="mt-1 cursor-pointer" checked={checked} disabled={disabled} aria-describedby={hint ? `${id}-hint` : undefined} onCheckedChange={(next) => onChange(next === true)} />
      <div className="py-0.5">
        <label htmlFor={id} className="cursor-pointer text-wt-text select-none">{label}</label>
        {hint ? <p id={`${id}-hint`} className="text-xs text-wt-text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}
