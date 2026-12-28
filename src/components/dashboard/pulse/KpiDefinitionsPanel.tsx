"use client";

import { Plus, Upload } from "lucide-react";

import { KpiFormDialog } from "@/components/dashboard/pulse/kpis/KpiFormDialog";
import { KpiSetDetail } from "@/components/dashboard/pulse/kpis/KpiSetDetail";
import { KpiSetList } from "@/components/dashboard/pulse/kpis/KpiSetList";
import { KpiSetEditorDialog } from "@/components/dashboard/pulse/KpiSetEditorDialog";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useKpiEditor } from "@/hooks/pulse/useKpiEditor";
import { setTotal, useKpiSets } from "@/hooks/pulse/useKpiSets";

/** The standard KPI sets by role: choose a set on the left, work on it on the right. */
export function KpiDefinitionsPanel() {
  const sets = useKpiSets();
  const editor = useKpiEditor(sets.refresh, { bandId: sets.filterBandId, department: sets.filterDepartment });
  const { status, bandName, selected } = sets;
  const { editingSet, deleteTarget, importInputRef } = editor;

  return (
    <div className="space-y-3">
      <SectionHeading
        title="KPI definitions"
        description="A set is the KPIs for one designation in one band and department. Its active KPIs should add up to 100%."
        actions={
          <>
            <input ref={importInputRef} type="file" accept=".csv,text/csv" className="hidden" aria-label="KPI definitions CSV" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void editor.handleImport(file); }} />
            <Button type="button" variant="outline" onClick={() => importInputRef.current?.click()} disabled={editor.importing}><Upload aria-hidden />{editor.importing ? "Importing…" : "Import CSV"}</Button>
            <Button type="button" onClick={() => editor.openAdd()}><Plus aria-hidden />Add KPI</Button>
          </>
        }
      />

      {sets.overweight.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-wt-danger-line bg-wt-danger-soft px-3 py-2 text-sm text-wt-danger">
          <span className="font-semibold">Over 100%:</span>
          {sets.overweight.map((set) => <button key={set.key} type="button" onClick={() => sets.select(set.key)} className="min-h-6 cursor-pointer text-left font-medium underline underline-offset-2">{set.label}, {bandName(set.bandId)}, {set.department}: {setTotal(set.goals)}%</button>)}
        </div>
      ) : null}

      {status === "loading" && sets.isEmpty ? <TableRowsSkeleton rows={8} columns={3} /> : null}
      {status === "error" ? <LoadFailed what="the KPIs" onRetry={sets.refresh} /> : null}
      {status === "done" && sets.isEmpty ? <EmptyState title="No KPIs yet" description="Add the first KPI, or import a CSV." /> : null}
      {!sets.isEmpty ? (
        <div className="wt-list-workspace">
          <ListToolbar
            search={<SearchInput id="kpi-search" value={sets.searchQuery} onChange={sets.setSearchQuery} placeholder="Search KPI or designation" aria-label="Search KPIs" />}
            filters={
              <>
                <ToolbarFilterSelect value={sets.filterBandId} onChange={sets.setFilterBandId} options={sets.bandOptions} placeholder="All bands" aria-label="Filter by band" compact className="w-full min-w-0 sm:w-36" />
                <ToolbarFilterSelect value={sets.filterDepartment} onChange={sets.setFilterDepartment} options={sets.departmentOptions} placeholder="All departments" aria-label="Filter by department" compact className="w-full min-w-0 sm:w-44" />
              </>
            }
            count={`${sets.sets.length} sets, ${sets.kpiCount} KPIs`}
          />
          <div className="grid border-t border-wt-border lg:grid-cols-[17rem_minmax(0,1fr)]">
            <KpiSetList state={sets} />
            {selected ? <KpiSetDetail set={selected} bandName={bandName} editor={editor} /> : null}
          </div>
        </div>
      ) : null}

      <KpiFormDialog editor={editor} sets={sets} />
      {editingSet ? (
        <KpiSetEditorDialog
          key={editingSet.key}
          open
          title={`${editingSet.label} · ${bandName(editingSet.bandId)} · ${editingSet.department}`}
          designation={editingSet.label}
          goals={editingSet.goals}
          onClose={() => editor.setEditingSet(null)}
          onSaved={() => { editor.setEditingSet(null); sets.refresh(); }}
        />
      ) : null}
      <ConfirmDialog open={deleteTarget != null} title="Delete this KPI?" description={deleteTarget ? `"${deleteTarget.kpi_name}" for ${deleteTarget.designation} will be removed. This can't be undone.` : ""} confirmLabel="Delete" tone="danger" loading={editor.deleting} onConfirm={() => void editor.confirmDelete()} onCancel={() => editor.setDeleteTarget(null)} />
    </div>
  );
}
