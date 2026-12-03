"use client";

import { Check, CircleDashed, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { OnboardFormState } from "@/utils/onboardFormState";

type Group = { title: string; done: number; total: number };

/** Required-field progress per form group; mirrors the checks `validateWorkStep` makes on submit. */
export function onboardReadiness(form: OnboardFormState): Group[] {
  const filled = (value: unknown) => String(value ?? "").trim().length > 0 && String(value) !== "0";
  const count = (values: unknown[]) => ({ done: values.filter(filled).length, total: values.length });
  const isConsultant = form.user_type === "CONSULTANT";
  const isIntern = form.user_type === "INTERN";
  return [
    { title: "Identity", ...count([form.emp_id, form.email, form.name]) },
    {
      title: "Role & access",
      ...count([form.user_type, form.portal_role, form.department, ...(isConsultant ? [] : [form.band_id]), form.role]),
    },
    {
      title: "Work arrangement",
      ...count([form.work_mode, form.work_location_type, form.category, form.reporting_manager_id]),
    },
    { title: "Start date", ...count(isIntern ? [form.doi, form.internship_duration] : [form.doj]) },
  ];
}

/**
 * The right-hand rail of the onboarding form: how complete the invite is, who it is for, what happens after
 * sending, and the one primary action. Sticky on wide screens; stacks under the form on phones.
 */
export function OnboardReadinessAside({
  form,
  departmentLabel,
  portalRoleLabel,
  disabled,
  submitting,
  onSubmit,
}: {
  form: OnboardFormState;
  departmentLabel?: string;
  portalRoleLabel?: string;
  disabled: boolean;
  submitting: boolean;
  onSubmit: () => void;
}) {
  const groups = onboardReadiness(form);
  const done = groups.reduce((sum, g) => sum + g.done, 0);
  const total = groups.reduce((sum, g) => sum + g.total, 0);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const name = form.name.trim();
  const isEmployeePortal = form.portal_role === "ROLE_EMPLOYEE";
  const startDate = form.user_type === "INTERN" ? form.doi : form.doj;

  return (
    <aside className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-4 xl:self-start">
      <section className="rounded-2xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-sm)]">
        <div className="border-b border-wt-border px-5 py-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold text-wt-text">Invite readiness</h2>
            <span className="text-xs tabular-nums text-wt-text-muted">
              {done} of {total} required
            </span>
          </div>
          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-wt-surface-3"
            role="progressbar"
            aria-label="Required fields completed"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-300",
                percent === 100 ? "bg-[var(--wt-accent)]" : "bg-[var(--wt-brand)]"
              )}
              style={{ width: `${percent}%` }}
            />
          </div>
          <ul className="mt-4 space-y-2">
            {groups.map((group) => {
              const complete = group.done === group.total;
              return (
                <li key={group.title} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-wt-text">
                    {complete ? (
                      <Check aria-hidden className="size-4 text-[var(--wt-accent)]" />
                    ) : (
                      <CircleDashed aria-hidden className="size-4 text-wt-text-faint" />
                    )}
                    {group.title}
                    <span className="sr-only">{complete ? "complete" : "incomplete"}</span>
                  </span>
                  <span className="text-xs tabular-nums text-wt-text-faint">
                    {group.done}/{group.total}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--wt-accent-soft)] font-[family-name:var(--font-brand)] text-sm font-semibold text-[var(--wt-accent)]"
            >
              {name ? name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") : "?"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-wt-text">{name || "New hire"}</p>
              <p className="truncate text-xs text-wt-text-muted">{form.email.trim() || "Work email not set"}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
            <div className="min-w-0">
              <dt className="text-wt-text-faint">Department</dt>
              <dd className="truncate font-medium text-wt-text">{departmentLabel || "—"}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-wt-text-faint">Designation</dt>
              <dd className="truncate font-medium text-wt-text">{form.role.trim() || "—"}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-wt-text-faint">Portal role</dt>
              <dd className="truncate font-medium text-wt-text">{portalRoleLabel || "—"}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-wt-text-faint">Starts</dt>
              <dd className="truncate font-medium tabular-nums text-wt-text">{startDate.trim() || "—"}</dd>
            </div>
          </dl>
        </div>

        <div className="border-t border-wt-border px-5 py-4">
          <Button
            variant="brand"
            type="button"
            className="h-10 w-full gap-2 text-sm"
            disabled={disabled}
            onClick={onSubmit}
          >
            <Send aria-hidden className="size-4" />
            {submitting ? "Creating…" : "Create And Invite Employee"}
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-wt-border px-5 py-4 text-xs leading-relaxed text-wt-text-muted">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-wt-text-faint">What happens next</p>
        {form.portal_role ? (
          isEmployeePortal ? (
            <p>They receive the invite and complete their personal details through self-service onboarding.</p>
          ) : (
            <p>This role skips self-service onboarding and is activated immediately after you create it.</p>
          )
        ) : (
          <p>
            Employee portal roles complete personal details during self-service onboarding; Manager and other staff
            roles skip that flow and are activated immediately.
          </p>
        )}
      </section>
    </aside>
  );
}
