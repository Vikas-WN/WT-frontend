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
      <legend className="mb-2 flex gap-2 text-sm leading-none font-medium text-wt-text">{label}<RequiredMark /></legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1 text-sm transition-colors duration-[var(--wt-duration-fast)]",
              "has-focus-visible:ring-2 has-focus-visible:ring-wt-brand has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-wt-surface-1",
              value === option.value
                ? "border-wt-brand bg-wt-brand-soft font-medium text-wt-brand"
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
