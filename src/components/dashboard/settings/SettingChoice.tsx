"use client";

import { useId } from "react";

import { SettingRow } from "./SettingRow";

/** One of a few choices, as native radio buttons in a single track. */
export function SettingChoice<T extends string>({ title, hint, value, options, disabled, onChange }: {
  title: string;
  hint?: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  disabled?: boolean;
  onChange: (next: T) => void;
}) {
  const name = useId();
  return (
    <SettingRow title={title} hint={hint} titleId={`${name}-title`}>
      <div role="radiogroup" aria-labelledby={`${name}-title`} className="flex w-full rounded-lg sm:w-auto bg-wt-surface-3 p-0.5">
        {options.map((option) => (
          <label key={option.value} className="relative inline-flex min-h-[calc(var(--wt-control)-0.25rem)] flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-transparent px-1 sm:px-3 text-sm font-medium text-wt-text-muted transition-colors hover:text-wt-text has-checked:border-wt-border has-checked:bg-wt-surface-1 has-checked:text-wt-text has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-wt-brand">
            <input type="radio" name={name} value={option.value} checked={value === option.value} disabled={disabled} onChange={() => onChange(option.value)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
    </SettingRow>
  );
}
