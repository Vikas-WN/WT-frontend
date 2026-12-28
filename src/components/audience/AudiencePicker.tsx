"use client";

import { ChipMultiPicker, type ChipOption } from "@/components/audience/ChipMultiPicker";
import { AUDIENCE_COPY, AUDIENCE_SCOPE_COPY } from "@/constants/audience";
import { cn } from "@/lib/utils";
import type { AudienceOptions, AudienceScope, AudienceSpec } from "@/types/audience";

/** True when the audience says enough to send: a scope that needs a list has at least one entry. */
export function isAudienceComplete(spec: AudienceSpec): boolean {
  switch (spec.scope) {
    case "DEPARTMENT":
      return spec.departments.length > 0;
    case "PROJECT":
      return spec.project_ids.length > 0;
    case "USERS":
      return spec.user_ids.length > 0;
    default:
      return true;
  }
}

/**
 * "Who is this for?" — pick everyone, departments, projects, your team, or specific people.
 * What's offered depends on the sender's role (HR/Admin anyone, managers their own team); that comes
 * from the server, so the picker never offers something the API would refuse.
 */
export function AudiencePicker({
  options,
  value,
  onChange,
}: {
  options: AudienceOptions;
  value: AudienceSpec;
  onChange: (next: AudienceSpec) => void;
}) {
  const departments: ChipOption[] = options.departments.map((name) => ({ value: name, label: name }));
  const projects: ChipOption[] = options.projects.map((p) => ({ value: String(p.id), label: p.name, hint: p.code }));
  const people: ChipOption[] = options.people.map((p) => ({
    value: String(p.id),
    label: p.name,
    hint: [p.email, p.department].filter(Boolean).join(" · "),
  }));

  const setScope = (scope: AudienceScope) => onChange({ ...value, scope });
  const incomplete = !isAudienceComplete(value);

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-medium text-wt-text">{AUDIENCE_COPY.sendTo}</p>
        <div role="radiogroup" aria-label={AUDIENCE_COPY.sendTo} className="flex flex-wrap gap-1.5">
          {options.scopes.map((scope) => {
            const on = value.scope === scope;
            return (
              <button
                key={scope}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setScope(scope)}
                className={cn(
                  "min-h-8 rounded-md border px-3 text-sm transition-colors pointer-coarse:min-h-10",
                  on ? "border-wt-brand bg-wt-brand-soft font-medium text-wt-text" : "border-wt-border text-wt-text-muted hover:bg-wt-surface-2 hover:text-wt-text"
                )}
              >
                {AUDIENCE_SCOPE_COPY[scope].label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-wt-text-muted">{AUDIENCE_SCOPE_COPY[value.scope].description}</p>
      </div>

      {value.scope === "DEPARTMENT" ? (
        <ChipMultiPicker
          label={AUDIENCE_COPY.departmentsLabel}
          options={departments}
          selected={value.departments}
          onChange={(next) => onChange({ ...value, departments: next })}
          error={incomplete ? AUDIENCE_COPY.chooseOne : undefined}
        />
      ) : null}
      {value.scope === "PROJECT" ? (
        <ChipMultiPicker
          label={AUDIENCE_COPY.projectsLabel}
          options={projects}
          selected={value.project_ids.map(String)}
          onChange={(next) => onChange({ ...value, project_ids: next.map(Number) })}
          error={incomplete ? AUDIENCE_COPY.chooseOne : undefined}
        />
      ) : null}
      {value.scope === "USERS" ? (
        <ChipMultiPicker
          label={AUDIENCE_COPY.peopleLabel}
          options={people}
          selected={value.user_ids.map(String)}
          onChange={(next) => onChange({ ...value, user_ids: next.map(Number) })}
          error={incomplete ? AUDIENCE_COPY.chooseOne : undefined}
        />
      ) : null}
    </div>
  );
}
