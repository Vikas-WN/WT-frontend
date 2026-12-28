"use client";

import { cn } from "@/lib/utils";

type SegmentedOption = { value: string; label: string };

/** Pill-style filter: a few mutually exclusive choices sitting in a gray track, the selected one raised. */
export function SegmentedTabs({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly SegmentedOption[];
  label: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={cn("inline-flex shrink-0 rounded-lg bg-wt-surface-3 p-0.5", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-md border px-2.5 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand",
            value === option.value ? "border-wt-border bg-wt-surface-1 text-wt-text" : "border-transparent text-wt-text-muted hover:text-wt-text"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
