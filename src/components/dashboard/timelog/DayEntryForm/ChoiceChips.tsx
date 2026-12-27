"use client";

import { RequiredMark } from "@/components/ui/required-mark";
import { useId } from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

/** One choice out of a few, all visible: native radio buttons, so arrow keys and screen readers work as expected. */
export function ChoiceChips({ label, value, options, onChange }: Props) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm leading-none font-medium text-wt-text">{label}<RequiredMark /></legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-[background-color,border-color,color,transform] duration-[var(--wt-duration)] ease-[var(--wt-ease)] active:scale-[0.97]",
              "has-focus-visible:ring-2 has-focus-visible:ring-[var(--wt-brand)] has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-wt-surface-1",
              value === option.value
                ? "border-[var(--wt-brand)] bg-[var(--wt-brand-soft)] font-medium text-[var(--wt-brand)]"
                : "border-wt-border-md text-wt-text hover:bg-wt-surface-2"
            )}
          >
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
