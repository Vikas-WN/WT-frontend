"use client";

import { Plus, SlidersHorizontal } from "lucide-react";

import { WeightNote } from "@/components/dashboard/pulse/kpis/WeightNote";
import { RowActions } from "@/components/dashboard/pulse/shared/RowActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { KpiEditor } from "@/hooks/pulse/useKpiEditor";
import { setTotal, type KpiSet } from "@/hooks/pulse/useKpiSets";
import { formatWeight, groupKpisByParameter, hasKpiParameters } from "@/utils/kpiParameters";

/** One set: its KPIs under their parameters, each with its weight. */
export function KpiSetDetail({ set, bandName, editor }: { set: KpiSet; bandName: (id: number) => string; editor: KpiEditor }) {
  const withParameters = hasKpiParameters(set.goals);
  return (
    <section aria-label={set.label} className="min-w-0">
      <header className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-wt-text">{set.label}</h3>
          <p className="text-sm text-wt-text-muted">{bandName(set.bandId)} · {set.department} · {set.goals.length} KPIs</p>
          <WeightNote total={setTotal(set.goals)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => editor.openAdd(set)}><Plus aria-hidden />Add KPI here</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => editor.setEditingSet(set)}><SlidersHorizontal aria-hidden />Edit set</Button>
        </div>
      </header>
      {groupKpisByParameter(set.goals).map((group) => (
        <div key={group.parameter ?? "_none"} className="border-t border-wt-border">
          {withParameters ? (
            <div className="flex items-center gap-3 bg-wt-surface-2 px-4 py-1">
              <h4 className="min-w-0 flex-1 text-sm font-semibold text-wt-text">{group.parameter ?? "No parameter"}</h4>
              <span className="text-xs font-medium tabular-nums text-wt-text-muted">{formatWeight(group.weight)}</span>
              <RowActions name={`parameter ${group.parameter ?? "(none)"} and its weights`} onEdit={() => editor.setEditingSet(set)} />
            </div>
          ) : null}
          <ul className="divide-y divide-wt-border">
            {group.items.map((row) => (
              <li key={row.id} className="flex items-start gap-3 px-4 py-2">
                <span className="w-11 shrink-0 pt-0.5 text-sm font-medium tabular-nums text-wt-text-muted">{formatWeight(row.weightage)}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-wt-text">{row.kpi_name}{row.active ? null : <Badge variant="secondary" className="ml-1.5 align-middle">Inactive</Badge>}</p>
                  {row.evaluation_criteria ? <p className="line-clamp-2 max-w-[84ch] text-xs text-wt-text-muted">{row.evaluation_criteria}</p> : null}
                </div>
                <RowActions name={row.kpi_name} onEdit={() => editor.openEdit(row)} onDelete={() => editor.setDeleteTarget(row)} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
