"use client";

import type { ReactNode } from "react";

import { PageHero } from "@/components/dashboard/ui/PageHero";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";

export type PulseNavItem<T extends string> = { value: T; label: string; badge?: number };

/** Pulse's page frame: title, what waits, tabs, then the open screen. */
export function PulseShell<T extends string>({
  description,
  items,
  value,
  onChange,
  actions,
  summary,
  children,
}: {
  description: string;
  /** Buttons beside the title. */
  actions?: ReactNode;
  /** Notices and figures between the title and the tabs. */
  summary?: ReactNode;
  items: readonly PulseNavItem<T>[];
  value: T;
  onChange: (value: T) => void;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero title="Pulse" description={description} action={actions} />
      {summary}
      <PageTabs
        aria-label="Pulse sections"
        items={items.map((item) => ({ value: item.value, label: item.badge ? `${item.label} (${item.badge})` : item.label }))}
        value={value}
        onValueChange={(next) => onChange(next as T)}
      />
      <div className="min-w-0">{children}</div>
    </>
  );
}
