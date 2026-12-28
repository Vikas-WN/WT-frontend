"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { FormField } from "@/types/exit-interview";

const OPTION_CLASS = "flex min-h-6 w-fit cursor-pointer items-start gap-2.5 text-sm font-normal text-wt-text";

type ControlProps<T> = { field: FormField; value: T; onChange: (next: T) => void; disabled: boolean };

export function MultiChoice({ field, value, onChange, disabled }: ControlProps<string[]>) {
  const none = field.exclusive_none_value;
  // "None of these" clears the others, and any other choice clears "none".
  const toggle = (option: string) => {
    if (none && option === none) return onChange(value.includes(option) ? [] : [none]);
    const rest = none ? value.filter((item) => item !== none) : value;
    onChange(rest.includes(option) ? rest.filter((item) => item !== option) : [...rest, option]);
  };
  return (
    <div className="space-y-2.5">
      {(field.options ?? []).map((option) => (
        <Label key={option.value} className={OPTION_CLASS}>
          <Checkbox className="mt-0.5" checked={value.includes(option.value)} disabled={disabled} onCheckedChange={() => toggle(option.value)} />
          <span>{option.label}</span>
        </Label>
      ))}
    </div>
  );
}

export function SingleChoice({ field, value, onChange, disabled, labelId }: ControlProps<string> & { labelId: string }) {
  return (
    <RadioGroup value={value} onValueChange={(next) => onChange(String(next))} disabled={disabled} aria-labelledby={labelId} className="space-y-1">
      {(field.options ?? []).map((option) => (
        <Label key={option.value} className={OPTION_CLASS}>
          <RadioGroupItem value={option.value} />
          <span>{option.label}</span>
        </Label>
      ))}
    </RadioGroup>
  );
}

export function ScaleChoice({ field, value, onChange, disabled }: ControlProps<number>) {
  const min = field.min ?? 1;
  const max = field.max ?? 10;
  return (
    <div className="w-full max-w-md space-y-1.5">
      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {Array.from({ length: max - min + 1 }, (_, index) => min + index).map((step) => (
          <Button key={step} type="button" size="sm" variant={value === step ? "default" : "outline"} aria-pressed={value === step} disabled={disabled} onClick={() => onChange(step)} className="px-0 tabular-nums">
            {step}
          </Button>
        ))}
      </div>
      {field.min_label || field.max_label ? (
        <div className="flex justify-between text-xs text-wt-text-muted">
          <span>{field.min_label ?? min}</span>
          <span>{field.max_label ?? max}</span>
        </div>
      ) : null}
    </div>
  );
}
