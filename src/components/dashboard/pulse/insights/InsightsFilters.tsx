import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { FilterDisclosure } from "@/components/dashboard/ui/FilterDisclosure";
import { Button } from "@/components/ui/button";
import type { InsightsFilters as FilterOptions, InsightsManagerType } from "@/types/kpi";

const ANY = "";
/** The dropdown treats "" as "nothing chosen" and shows its placeholder, so "All …" gets its own option value. */
const ALL = "all";
const pick = (v: string) => (v === ALL ? ANY : v);

export type FilterState = { projectCode: string; managerId: string; managerType: "" | InsightsManagerType };
export const NO_FILTERS: FilterState = { projectCode: ANY, managerId: ANY, managerType: ANY };

/** Narrow every chart and table to one project, one reviewing manager and/or one manager type. */
export function InsightsFilters({ options, value, onChange }: { options: FilterOptions | undefined; value: FilterState; onChange: (next: FilterState) => void }) {
  const active = [value.projectCode, value.managerId, value.managerType].filter((v) => v !== ANY).length;
  if (!options && !active) return null;
  const projects = options?.projects ?? [];
  const managers = options?.managers ?? [];
  const types = options?.manager_types ?? [];
  return (
    <FilterDisclosure activeCount={active}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-44"><ToolbarFilterSelect
          compact
          value={value.projectCode || ALL}
          onChange={(v) => onChange({ ...value, projectCode: pick(v) })}
          options={[{ value: ALL, label: "All projects" }, ...projects.map((p) => ({ value: p.code, label: p.name }))]}
          disabled={projects.length === 0}
          aria-label="Project"
        /></div>
        <div className="w-full sm:w-44"><ToolbarFilterSelect
          compact
          value={value.managerType || ALL}
          onChange={(v) => onChange({ ...value, managerType: pick(v) as FilterState["managerType"] })}
          options={[{ value: ALL, label: "All manager types" }, ...types.map((t) => ({ value: t.key, label: t.label }))]}
          disabled={types.length === 0}
          aria-label="Manager type"
        /></div>
        <div className="w-full sm:w-44"><ToolbarFilterSelect
          compact
          value={value.managerId || ALL}
          onChange={(v) => onChange({ ...value, managerId: pick(v) })}
          options={[{ value: ALL, label: "All managers" }, ...managers.map((m) => ({ value: String(m.id), label: m.name }))]}
          disabled={managers.length === 0}
          aria-label="Manager"
        /></div>
        {active ? <Button type="button" variant="ghost" onClick={() => onChange(NO_FILTERS)}>Clear filters</Button> : null}
      </div>
    </FilterDisclosure>
  );
}

/** A short "WebTrak · Delivery Manager" line describing the filters in effect, or null when none are. */
export function filterSummary(options: FilterOptions | undefined, value: FilterState): string | null {
  const parts = [
    value.projectCode ? options?.projects.find((p) => p.code === value.projectCode)?.name ?? value.projectCode : null,
    value.managerType ? options?.manager_types.find((t) => t.key === value.managerType)?.label ?? value.managerType : null,
    value.managerId ? options?.managers.find((m) => String(m.id) === value.managerId)?.name ?? null : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
