"use client";

import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { DASHBOARD_ROUTES } from "@/constants/routes";

/**
 * People operations frame shared by the HR / Admin lifecycle and administration screens (onboarding,
 * compliance, offboarding, exit insights, masters, uploads…). One header, one panel style, one figure strip,
 * so the employee lifecycle reads as a single suite instead of unrelated pages.
 */

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>;

export type LifecycleStage = "onboard" | "verify" | "comply" | "offboard" | "exit";

const LIFECYCLE: ReadonlyArray<{ id: LifecycleStage; label: string; href?: string }> = [
  { id: "onboard", label: "Onboard", href: DASHBOARD_ROUTES.employee },
  { id: "verify", label: "Verify" },
  { id: "comply", label: "Comply", href: DASHBOARD_ROUTES.compliance },
  { id: "offboard", label: "Offboard", href: DASHBOARD_ROUTES.offboarding },
  { id: "exit", label: "Exit insights", href: "/dashboard/exit-interview/submissions" },
];

/** Page header: a tinted mark, the title with a persona chip, a one-line purpose and the page's actions. */
export function PeopleOpsHeader({
  icon: Icon,
  title,
  eyebrow,
  persona,
  description,
  actions,
  stage,
}: {
  icon: IconType;
  title: string;
  eyebrow?: string;
  persona?: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** When set, a lifecycle trail shows where this screen sits between joining and leaving. */
  stage?: LifecycleStage;
}) {
  return (
    <header data-page-hero className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--wt-brand)] to-[var(--wt-accent)] text-white shadow-[0_8px_24px_-10px_var(--wt-brand)]"
          >
            <Icon className="size-6" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-wt-text-faint">{eyebrow}</p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-[family-name:var(--font-brand)] text-[1.6rem] font-semibold leading-tight tracking-[-0.02em] text-wt-text">
                {title}
              </h1>
              {persona ? (
                <span className="rounded-full border border-[var(--wt-accent)]/30 bg-[var(--wt-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--wt-accent)]">
                  {persona}
                </span>
              ) : null}
            </div>
            {description ? <p className="mt-0.5 max-w-2xl text-sm text-wt-text-muted">{description}</p> : null}
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {stage ? <LifecycleTrail current={stage} /> : null}
    </header>
  );
}

/** Joining → leaving, with the current screen highlighted. Stages without a screen yet are shown, not linked. */
export function LifecycleTrail({ current }: { current: LifecycleStage }) {
  const currentIndex = LIFECYCLE.findIndex((step) => step.id === current);
  return (
    <nav aria-label="Employee lifecycle" className="-mx-1 overflow-x-auto px-1">
      <ol className="flex min-w-max items-center gap-1.5 text-xs">
        {LIFECYCLE.map((step, index) => {
          const active = step.id === current;
          const before = index < currentIndex;
          const body = (
            <>
              <span
                aria-hidden
                className={cn(
                  "flex size-5 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums",
                  active
                    ? "bg-[var(--wt-brand)] text-[var(--wt-brand-text)]"
                    : before
                      ? "bg-[var(--wt-accent-soft)] text-[var(--wt-accent)]"
                      : "bg-wt-surface-3 text-wt-text-faint"
                )}
              >
                {before ? <Check className="size-3" /> : index + 1}
              </span>
              <span>{step.label}</span>
              {!step.href ? <span className="text-[10px] text-wt-text-faint">· soon</span> : null}
            </>
          );
          const chip = cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors",
            active
              ? "border-[var(--wt-brand)]/30 bg-[var(--wt-brand-soft)] text-wt-text"
              : "border-wt-border bg-wt-surface-1 text-wt-text-muted"
          );
          return (
            <li key={step.id} className="flex items-center gap-1.5">
              {index > 0 ? <span aria-hidden className="h-px w-4 bg-wt-border" /> : null}
              {step.href && !active ? (
                <Link
                  href={step.href}
                  className={cn(chip, "hover:bg-wt-surface-2 hover:text-wt-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50")}
                >
                  {body}
                </Link>
              ) : (
                <span className={chip} aria-current={active ? "step" : undefined}>
                  {body}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The one panel style for these screens, with an optional header row. */
export function OpsPanel({
  title,
  subtitle,
  icon: Icon,
  actions,
  children,
  className,
  bodyClassName,
  id,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: IconType;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn("min-w-0 rounded-2xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-sm)]", className)}
    >
      {title || actions ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-wt-border px-5 py-4">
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
          {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export type OpsFigure = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "neutral" | "brand" | "accent" | "warning" | "danger";
};

const FIGURE_TONE: Record<NonNullable<OpsFigure["tone"]>, string> = {
  neutral: "bg-wt-text-faint",
  brand: "bg-[var(--wt-brand)]",
  accent: "bg-[var(--wt-accent)]",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
};

/** Summary first: one strip of up to four key figures, divided by hairlines rather than separate cards. */
export function OpsFigureStrip({ items, loading = false }: { items: OpsFigure[]; loading?: boolean }) {
  return (
    <dl
      className={cn(
        "grid overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-sm)]",
        "grid-cols-2 divide-wt-border max-sm:[&>*:nth-child(n+3)]:border-t max-sm:[&>*:nth-child(even)]:border-l",
        items.length >= 4 ? "sm:grid-cols-4" : items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        "sm:divide-x"
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0 border-wt-border px-5 py-4">
          <dt className="flex items-center gap-2 text-xs font-medium text-wt-text-muted">
            <span aria-hidden className={cn("size-1.5 rounded-full", FIGURE_TONE[item.tone ?? "neutral"])} />
            {item.label}
          </dt>
          <dd className="mt-1.5 font-[family-name:var(--font-brand)] text-2xl font-semibold tabular-nums tracking-tight text-wt-text">
            {loading ? <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-wt-surface-3" /> : item.value}
          </dd>
          {item.hint ? <dd className="mt-0.5 truncate text-xs text-wt-text-faint">{item.hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

/** A titled group of fields inside a long form; keeps 20+ inputs scannable. */
export function OpsFormGroup({
  step,
  title,
  description,
  children,
}: {
  step?: number;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="min-w-0 border-t border-wt-border pt-5 first:border-t-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <div className="mb-4 flex items-start gap-3">
        {step ? (
          <span
            aria-hidden
            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-wt-surface-3 text-[11px] font-semibold tabular-nums text-wt-text-muted"
          >
            {step}
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-wt-text">{title}</p>
          {description ? <p className="mt-0.5 text-xs text-wt-text-muted">{description}</p> : null}
        </div>
      </div>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Status shown as text plus a dot (never colour alone). */
export function OpsStatusChip({ tone, children }: { tone: OpsFigure["tone"]; children: ReactNode }) {
  const palette: Record<NonNullable<OpsFigure["tone"]>, string> = {
    neutral: "border-wt-border bg-wt-surface-2 text-wt-text-muted",
    brand: "border-[var(--wt-brand)]/25 bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]",
    accent: "border-[var(--wt-accent)]/25 bg-[var(--wt-accent-soft)] text-[var(--wt-accent)]",
    warning: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200",
    danger: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200",
  };
  const key = tone ?? "neutral";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold", palette[key])}>
      <span aria-hidden className={cn("size-1.5 rounded-full", FIGURE_TONE[key])} />
      {children}
    </span>
  );
}
