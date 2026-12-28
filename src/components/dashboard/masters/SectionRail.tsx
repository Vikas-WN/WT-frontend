"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface RailItem { value: string; label: string; meta?: ReactNode }

/** Choose one of several lists or tasks: a rail beside the work, or one scrolling line above it on a small screen. */
export function SectionRail({ label, items, value, disabled, onChange }: {
  label: string;
  items: readonly RailItem[];
  value: string;
  disabled?: boolean;
  onChange: (next: string) => void;
}) {
  return (
    <nav aria-label={label} className="min-w-0 lg:sticky lg:top-5 lg:self-start">
      <ul className="flex gap-0.5 overflow-x-auto border-b border-wt-border pb-1.5 lg:flex-col lg:overflow-visible lg:border-0 lg:pb-0">
        {items.map((item) => (
          <li key={item.value} className="shrink-0">
            <button
              type="button"
              disabled={disabled}
              aria-current={item.value === value ? "true" : undefined}
              onClick={() => onChange(item.value)}
              className={cn(
                "flex min-h-8 w-full cursor-pointer items-center justify-between gap-3 whitespace-nowrap rounded-lg px-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:min-h-11",
                item.value === value ? "bg-wt-brand-soft font-medium text-wt-brand" : "text-wt-text-muted hover:bg-wt-surface-3 hover:text-wt-text"
              )}
            >
              {item.label}
              {item.meta ? <span className="text-xs font-normal">{item.meta}</span> : null}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
