"use client";

import type { ComponentType, ReactNode } from "react";
import { Activity } from "lucide-react";

import { cn } from "@/lib/utils";

export type PulseNavItem<T extends string> = { value: T; label: string; icon: ComponentType<{ className?: string }>; badge?: number };

/**
 * Pulse's own page frame: an identity header (mark, title, role, one-line purpose) and a tab bar with icons. The
 * active screen sits straight on the page below it — no card around the whole tab — so each screen's own panels
 * carry the structure.
 */
export function PulseShell<T extends string>({
  role,
  description,
  items,
  value,
  onChange,
  actions,
  summary,
  children,
}: {
  role: string;
  description: string;
  /** Buttons beside the title. */
  actions?: ReactNode;
  /** A live overview between the title and the tabs. */
  summary?: ReactNode;
  items: readonly PulseNavItem<T>[];
  value: T;
  onChange: (value: T) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <header data-page-hero className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]"
          >
            <Activity className="size-6" strokeWidth={2.25} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-wt-text">Pulse</h1>
              <span className="rounded-full border border-[var(--wt-brand)]/25 bg-[var(--wt-brand-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--wt-brand)]">
                {role}
              </span>
            </div>
            <p className="mt-0.5 max-w-2xl text-sm text-wt-text-muted">{description}</p>
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </header>

      {summary}

      <nav aria-label="Pulse sections" className="min-w-0">
        <div role="tablist" className="grid grid-cols-[repeat(auto-fit,minmax(6.25rem,1fr))] gap-1 sm:inline-flex sm:max-w-full sm:flex-wrap sm:items-center rounded-2xl border border-wt-border bg-wt-surface-1 p-1 shadow-[var(--wt-shadow-sm)]">
          {items.map(({ value: id, label, icon: Icon, badge }) => {
            const active = id === value;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange(id)}
                className={cn(
                  "inline-flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-center text-xs sm:flex-row sm:gap-2 sm:px-3.5 sm:text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                  active
                    ? "bg-[var(--wt-brand)] text-[var(--wt-brand-text)] shadow-[0_4px_14px_-6px_var(--wt-brand)]"
                    : "text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text"
                )}
              >
                <Icon className="size-4" />
                {label}
                {badge ? (
                  <span className={cn("rounded-full px-1.5 text-[11px] font-semibold tabular-nums", active ? "bg-white/25" : "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]")}>
                    {badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      <div role="tabpanel" className="min-w-0">
        {children}
      </div>
    </div>
  );
}

/** A Pulse panel: the one card style every Pulse screen uses, with an optional header row. */
export function PulsePanel({
  title,
  subtitle,
  icon: Icon,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("min-w-0 rounded-2xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-sm)]", className)}>
      {title || actions ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-wt-border px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            {Icon ? (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]">
                <Icon className="size-4" />
              </span>
            ) : null}
            <div className="min-w-0">
              {title ? <h3 className="text-sm font-semibold text-wt-text">{title}</h3> : null}
              {subtitle ? <p className="mt-0.5 text-xs text-wt-text-muted">{subtitle}</p> : null}
            </div>
          </div>
          {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
