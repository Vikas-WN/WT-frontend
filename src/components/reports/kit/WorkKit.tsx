"use client";

import type { ComponentType, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Small layout kit shared by the work, delivery and insights screens (time logs, allocation, clients, reports,
 * learning). It mirrors the Pulse frame: white panels on the porcelain canvas, one summary strip per screen, and
 * quiet section headers, so these screens read as one product.
 */

export type StatTone = "brand" | "accent" | "info" | "warning" | "danger" | "success" | "neutral";

const TONE_DOT: Record<StatTone, string> = {
  brand: "bg-[var(--wt-brand)]",
  accent: "bg-[var(--wt-accent)]",
  info: "bg-sky-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
  success: "bg-emerald-500",
  neutral: "bg-wt-text-faint",
};

const TONE_ICON: Record<StatTone, string> = {
  brand: "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]",
  accent: "bg-[var(--wt-accent-soft)] text-[var(--wt-accent)]",
  info: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  warning: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  danger: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  success: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  neutral: "bg-wt-surface-3 text-wt-text-muted",
};

export type StatItem = {
  label: string;
  value: ReactNode;
  /** One short line under the figure: a unit, a comparison or what it means. */
  hint?: ReactNode;
  tone?: StatTone;
  icon?: ComponentType<{ className?: string }>;
};

/** One strip of 2–4 headline figures, divided by hairlines; stacks two-up on phones. */
export function StatStrip({ items, loading, className }: { items: readonly StatItem[]; loading?: boolean; className?: string }) {
  const cols = items.length >= 4 ? "lg:grid-cols-4" : items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <section
      aria-label="Summary"
      className={cn(
        "grid grid-cols-2 overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-sm)]",
        cols,
        className
      )}
    >
      {items.map(({ label, value, hint, tone = "neutral", icon: Icon }, index) => (
        <div
          key={label}
          className={cn(
            "flex min-w-0 items-start gap-3 px-4 py-4 sm:px-5",
            index % 2 === 1 && "border-l border-wt-border",
            index >= 2 && "border-t border-wt-border lg:border-t-0",
            index >= 1 && "lg:border-l lg:border-wt-border"
          )}
        >
          {Icon ? (
            <span className={cn("mt-0.5 hidden size-9 shrink-0 items-center justify-center rounded-xl sm:flex", TONE_ICON[tone])}>
              <Icon className="size-4" />
            </span>
          ) : null}
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-medium text-wt-text-muted">
              {!Icon ? <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", TONE_DOT[tone])} /> : null}
              <span className="truncate">{label}</span>
            </p>
            <p className="mt-1 font-[family-name:var(--font-brand)] text-2xl font-semibold tabular-nums leading-tight tracking-[-0.02em] text-wt-text">
              {loading ? <span className="inline-block h-6 w-12 animate-pulse rounded-md bg-wt-surface-3 align-middle" /> : value}
            </p>
            {hint ? <p className="mt-0.5 truncate text-xs text-wt-text-faint">{hint}</p> : null}
          </div>
        </div>
      ))}
    </section>
  );
}

/** The panel every screen in this group uses: optional header row (icon, title, subtitle, actions) and a body. */
export function WorkPanel({
  title,
  subtitle,
  icon: Icon,
  actions,
  children,
  className,
  bodyClassName,
  footer,
  as: Tag = "section",
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  footer?: ReactNode;
  as?: "section" | "div" | "aside";
}) {
  return (
    <Tag className={cn("flex min-w-0 flex-col rounded-2xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-sm)]", className)}>
      {title || actions ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-wt-border px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-start gap-3">
            {Icon ? (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]">
                <Icon className="size-4" />
              </span>
            ) : null}
            <div className="min-w-0">
              {title ? <h2 className="text-sm font-semibold text-wt-text">{title}</h2> : null}
              {subtitle ? <p className="mt-0.5 text-xs text-wt-text-muted">{subtitle}</p> : null}
            </div>
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn("min-w-0 flex-1 p-4 sm:p-5", bodyClassName)}>{children}</div>
      {footer ? <footer className="border-t border-wt-border px-4 py-3 sm:px-5">{footer}</footer> : null}
    </Tag>
  );
}

/** A quiet in-page section heading (eyebrow-sized) with an optional trailing action. */
export function SectionHeading({ title, hint, action, className }: { title: ReactNode; hint?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-2", className)}>
      <div className="min-w-0">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-wt-text-faint">{title}</h2>
        {hint ? <p className="mt-0.5 text-sm text-wt-text-muted">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Icon-led tab bar (Pulse style) for switching views inside a screen. */
export function ViewTabs<T extends string>({
  label,
  items,
  value,
  onChange,
  className,
}: {
  label: string;
  items: readonly { value: T; label: string; icon?: ComponentType<{ className?: string }>; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("-mx-1 overflow-x-auto px-1", className)}>
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex min-w-max items-center gap-1 rounded-2xl border border-wt-border bg-wt-surface-1 p-1 shadow-[var(--wt-shadow-sm)]"
      >
        {items.map(({ value: id, label: text, icon: Icon, count }) => {
          const active = id === value;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
                active
                  ? "bg-[var(--wt-brand)] text-[var(--wt-brand-text)] shadow-[0_4px_14px_-6px_var(--wt-brand)]"
                  : "text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text"
              )}
            >
              {Icon ? <Icon className="size-4" /> : null}
              {text}
              {typeof count === "number" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] tabular-nums",
                    active ? "bg-white/20" : "bg-wt-surface-3 text-wt-text-muted"
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A friendly inline empty line with an optional next action, for use inside panels. */
export function QuietEmpty({ title, hint, action, icon: Icon, className }: { title: string; hint?: string; action?: ReactNode; icon?: ComponentType<{ className?: string }>; className?: string }) {
  return (
    <div role="status" className={cn("flex flex-col items-center justify-center gap-2 px-4 py-10 text-center", className)}>
      {Icon ? (
        <span className="flex size-11 items-center justify-center rounded-2xl bg-wt-surface-2 text-wt-text-faint">
          <Icon className="size-5" />
        </span>
      ) : null}
      <p className="text-sm font-semibold text-wt-text">{title}</p>
      {hint ? <p className="max-w-sm text-sm text-wt-text-muted">{hint}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
