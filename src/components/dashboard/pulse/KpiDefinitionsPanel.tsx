"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Pencil, Plus, SlidersHorizontal, Trash2, Upload } from "lucide-react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { SelectField, TextAreaField, InputField } from "@/components/dashboard/ui/forms";
import { DesignationCombobox } from "@/components/employee-onboarding/DesignationCombobox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { KpiSetEditorDialog } from "@/components/dashboard/pulse/KpiSetEditorDialog";
import { ApiError } from "@/api/error";
import { hrmsService } from "@/services/hrms.service";
import { cn } from "@/lib/utils";
import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import type { BandListItem, DepartmentListItem } from "@/types/masters";
import type { KpiDefinitionItem, KpiDefinitionWritePayload } from "@/types/kpi";
import { notifyError, notifySuccess } from "@/lib/notify";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import { formatWeight, groupKpisByParameter, hasKpiParameters } from "@/utils/kpiParameters";

type FormState = {
  bandId: string;
  department: string;
  designation: string;
  kpiName: string;
  parameter: string;
  evaluationCriteria: string;
  weightage: string;
  active: boolean;
};

function emptyForm(defaults: { bandId: string; department: string }): FormState {
  return {
    bandId: defaults.bandId,
    department: defaults.department,
    designation: "",
    kpiName: "",
    parameter: "",
    evaluationCriteria: "",
    weightage: "20",
    active: true,
  };
}

function weightageError(raw: string): string | null {
  const n = Number(raw);
  if (raw.trim() === "" || Number.isNaN(n)) return "Enter a weightage.";
  if (!(n > 0) || n > 100) return "Weightage must be greater than 0 and at most 100.";
  return null;
}

/** Groups KPIs by designation (the role a set of goals apply to) so weight
 *  overlap within a band + department can be caught at a glance. */
function normKey(value: string): string {
  const s = value.trim();
  return s ? s.toLowerCase() : "unassigned";
}

type WeightCombo = {
  key: string;
  designation: string;
  bandId: number;
  department: string;
  sum: number;
  count: number;
};

export function KpiDefinitionsPanel() {
  const [bands, setBands] = useState<BandListItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentListItem[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const [bandsRes, deptRes] = await Promise.all([
          hrmsService.getBands(),
          hrmsService.getDepartments(),
        ]);
        setBands(bandsRes.data ?? []);
        setDepartments(deptRes.data ?? []);
      } catch {
        notifyError("Couldn't load bands and departments.");
      }
    })();
  }, []);

  const bandNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const b of bands) map.set(b.id, b.name?.trim() || `Band ${b.id}`);
    return map;
  }, [bands]);

  // Bump to re-run the fetch below (retry button, after a create/update/delete).
  const [reloadTick, setReloadTick] = useState(0);
  const refresh = useCallback(() => setReloadTick((t) => t + 1), []);

  // No band/department gate — every KPI loads once, grouped and filterable below.
  const kpis = useLoad<KpiDefinitionItem[]>(
    () => hrmsService.getKpiDefinitions({}).then((res) => (Array.isArray(res.data) ? res.data : [])),
    [reloadTick]
  );
  const allRows = useMemo(() => kpis.data ?? [], [kpis.data]);
  const status = kpis.status;

  useEffect(() => {
    if (status === "error") notifyError("Couldn't load KPI definitions.");
  }, [status]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterBandId, setFilterBandId] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRows.filter((row) => {
      if (filterBandId && String(row.band_id) !== filterBandId) return false;
      if (filterDepartment && row.department !== filterDepartment) return false;
      if (!q) return true;
      const bandLabel = bandNameById.get(row.band_id) ?? "";
      return (
        row.kpi_name.toLowerCase().includes(q) ||
        (row.parameter ?? "").toLowerCase().includes(q) ||
        (row.evaluation_criteria ?? "").toLowerCase().includes(q) ||
        row.designation.toLowerCase().includes(q) ||
        row.department.toLowerCase().includes(q) ||
        bandLabel.toLowerCase().includes(q)
      );
    });
  }, [allRows, searchQuery, filterBandId, filterDepartment, bandNameById]);

  // One group per designation *per band*: the same designation (e.g. Architect)
  // can carry a different KPI set in each band it spans. Keyed like weightReport.
  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { key: string; label: string; bandId: number; department: string; goals: KpiDefinitionItem[] }
    >();
    for (const row of filtered) {
      const label = row.designation.trim() || "Unassigned";
      const key = `${normKey(label)}||${row.band_id}||${normKey(row.department)}`;
      if (!map.has(key)) map.set(key, { key, label, bandId: row.band_id, department: row.department, goals: [] });
      map.get(key)?.goals.push(row);
    }
    const bandLabel = (id: number) => bandNameById.get(id) ?? `Band ${id}`;
    return Array.from(map.values()).sort(
      (a, b) =>
        bandLabel(b.bandId).localeCompare(bandLabel(a.bandId)) ||
        a.department.localeCompare(b.department) ||
        a.label.localeCompare(b.label)
    );
  }, [filtered, bandNameById]);

  // A designation's KPIs for one band + department must not add up past 100% —
  // this is the check HR actually relies on before opening a submission window.
  const weightReport = useMemo(() => {
    const combos = new Map<string, WeightCombo>();
    for (const row of filtered) {
      const key = `${normKey(row.designation)}||${row.band_id}||${normKey(row.department)}`;
      const prev = combos.get(key) ?? {
        key,
        designation: row.designation.trim() || "Unassigned",
        bandId: row.band_id,
        department: row.department,
        sum: 0,
        count: 0,
      };
      // Inactive KPIs aren't rated, so they don't count toward the 100%.
      if (row.active) prev.sum += Number(row.weightage) || 0;
      prev.count += 1;
      combos.set(key, prev);
    }
    const all = Array.from(combos.values()).map((c) => ({ ...c, sum: Math.round(c.sum * 10) / 10 }));
    return { overweight: all.filter((c) => c.sum > 100) };
  }, [filtered]);

  // The set open in the detail pane (one designation in one band + department); the first one by default.
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selectedSet = grouped.find((g) => g.key === selectedKey) ?? grouped[0] ?? null;
  const setPages = usePaged(grouped, 14, [searchQuery, filterBandId, filterDepartment]);
  const overweightKeys = useMemo(() => new Set(weightReport.overweight.map((c) => c.key)), [weightReport]);

  const bandOptions = bands
    .filter((b) => b.name)
    .map((b) => ({ value: String(b.id), label: b.name as string }));
  const departmentOptions = departments.map((d) => ({ value: d.name, label: d.name }));

  const [dialog, setDialog] = useState<{ mode: "add" | "edit"; row?: KpiDefinitionItem } | null>(
    null
  );
  const [form, setForm] = useState<FormState>(emptyForm({ bandId: "", department: "" }));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingSet, setEditingSet] = useState<(typeof grouped)[number] | null>(null);
  const closeDialog = useCallback(() => {
    if (!saving) setDialog(null);
  }, [saving]);

  const [deleteTarget, setDeleteTarget] = useState<KpiDefinitionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const importInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const handleImport = async (file: File) => {
    setImporting(true);
    try {
      const res = await hrmsService.importKpiDefinitionsCsv(file);
      notifySuccess(res.message ?? "KPI definitions imported.");
      refresh();
    } catch (error) {
      notifyError(
        toUserFriendlyApiErrorMessage(
          error,
          error instanceof ApiError ? error.message : "Couldn't import the CSV."
        )
      );
    } finally {
      setImporting(false);
    }
  };

  const openAdd = (inSet?: { bandId: number; department: string; label: string }) => {
    setForm(
      inSet
        ? { ...emptyForm({ bandId: String(inSet.bandId), department: inSet.department }), designation: inSet.label }
        : emptyForm({ bandId: filterBandId, department: filterDepartment })
    );
    setFormError(null);
    setDialog({ mode: "add" });
  };

  const openEdit = (row: KpiDefinitionItem) => {
    setForm({
      bandId: String(row.band_id),
      department: row.department,
      designation: row.designation,
      kpiName: row.kpi_name,
      parameter: row.parameter ?? "",
      evaluationCriteria: row.evaluation_criteria ?? "",
      weightage: String(row.weightage),
      active: row.active,
    });
    setFormError(null);
    setDialog({ mode: "edit", row });
  };

  const submit = async () => {
    if (!form.bandId) {
      setFormError("Pick a band.");
      return;
    }
    if (!form.department) {
      setFormError("Pick a department.");
      return;
    }
    if (!form.designation.trim()) {
      setFormError("Pick or add a designation.");
      return;
    }
    if (!form.kpiName.trim()) {
      setFormError("KPI name is required.");
      return;
    }
    const wErr = weightageError(form.weightage);
    if (wErr) {
      setFormError(wErr);
      return;
    }
    setFormError(null);
    setSaving(true);
    const payload: KpiDefinitionWritePayload = {
      band_id: Number(form.bandId),
      department: form.department,
      designation: form.designation.trim(),
      kpi_name: form.kpiName.trim(),
      parameter: form.parameter.trim() || null,
      evaluation_criteria: form.evaluationCriteria.trim() || null,
      weightage: Number(form.weightage),
      active: form.active,
    };
    try {
      if (dialog?.mode === "edit" && dialog.row) {
        await hrmsService.updateKpiDefinition(dialog.row.id, payload);
        notifySuccess("KPI updated.");
      } else {
        await hrmsService.createKpiDefinition(payload);
        notifySuccess("KPI added.");
      }
      setDialog(null);
      refresh();
    } catch (error) {
      const message = toUserFriendlyApiErrorMessage(
        error,
        error instanceof ApiError ? error.message : "Couldn't save the KPI."
      );
      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await hrmsService.deleteKpiDefinition(deleteTarget.id);
      notifySuccess("KPI deleted.");
      setDeleteTarget(null);
      refresh();
    } catch (error) {
      notifyError(
        toUserFriendlyApiErrorMessage(
          error,
          error instanceof ApiError ? error.message : "Couldn't delete the KPI."
        )
      );
    } finally {
      setDeleting(false);
    }
  };

  const formBandId = form.bandId ? Number(form.bandId) : 0;

  const setTotal = (goals: KpiDefinitionItem[]) =>
    Math.round(goals.reduce((sum, row) => sum + (row.active ? Number(row.weightage) || 0 : 0), 0) * 10) / 10;
  const bandName = (id: number) => bandNameById.get(id) ?? `Band ${id}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">KPI definitions</h3>
          <p className="mt-0.5 text-xs text-wt-text-muted">
            {grouped.length} KPI sets · {filtered.length} KPIs. A set is the KPIs for one designation in one band and department; its
            active KPIs should add up to 100%.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void handleImport(file);
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={() => importInputRef.current?.click()} disabled={importing}>
            <Upload className="size-4" /> {importing ? "Importing…" : "Import CSV"}
          </Button>
          <Button type="button" size="sm" onClick={() => openAdd()}>
            <Plus className="size-4" /> Add KPI
          </Button>
        </div>
      </div>

      {weightReport.overweight.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-2.5">
          <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-semibold text-destructive">
            <AlertTriangle className="size-4" /> Over 100%:
          </span>
          {weightReport.overweight.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setSelectedKey(c.key)}
              className="rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/15"
            >
              {c.designation} · {bandName(c.bandId)} · {c.department} — {c.sum}%
            </button>
          ))}
        </div>
      ) : null}

      {status === "loading" ? (
        <SectionLoading label="" />
      ) : status === "error" ? (
        <EmptyState
          title="Couldn't load the KPIs"
          className="py-12"
          action={
            <Button type="button" variant="outline" size="sm" onClick={refresh}>
              Try again
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <aside className="flex min-h-0 flex-col gap-2.5 rounded-2xl border border-wt-border bg-wt-surface-1 p-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]">
            <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search KPI, designation…" aria-label="Search KPIs" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <ToolbarFilterSelect value={filterBandId} onChange={setFilterBandId} options={bandOptions} placeholder="All bands" aria-label="Filter by band" compact />
              <ToolbarFilterSelect
                value={filterDepartment}
                onChange={setFilterDepartment}
                options={departmentOptions}
                placeholder="All departments"
                aria-label="Filter by department"
                compact
              />
            </div>
            <ul className="-mr-1 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
              {grouped.length === 0 ? <li className="px-2 py-8 text-center text-sm text-wt-text-muted">No KPI sets match.</li> : null}
              {setPages.pageItems.map((group) => {
                const active = group.key === selectedSet?.key;
                const total = setTotal(group.goals);
                const over = overweightKeys.has(group.key);
                return (
                  <li key={group.key}>
                    <button
                      type="button"
                      onClick={() => setSelectedKey(group.key)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors",
                        active ? "border-[var(--wt-brand)] bg-[var(--wt-brand-soft)]" : "border-transparent hover:bg-wt-surface-2"
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-wt-text">{group.label}</span>
                        <span className="block truncate text-[11px] text-wt-text-muted">
                          {bandName(group.bandId)} · {group.department} · {group.goals.length} KPIs
                        </span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold",
                          over ? "bg-destructive/10 text-destructive" : total === 100 ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        )}
                        title={over ? "Adds up to more than 100%" : total === 100 ? "Adds up to 100%" : "Doesn't add up to 100%"}
                      >
                        {total}%
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Pager {...setPages} className="border-t border-wt-border pt-2.5" />
          </aside>

          {selectedSet ? (
            <section className="min-w-0 space-y-3">
              <header className="rounded-2xl border border-wt-border bg-wt-surface-1 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-wt-text">{selectedSet.label}</h3>
                    <p className="text-xs text-wt-text-muted">
                      {bandName(selectedSet.bandId)} · {selectedSet.department} · {selectedSet.goals.length} KPIs
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => openAdd(selectedSet)}>
                      <Plus className="size-3.5" /> Add KPI here
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => setEditingSet(selectedSet)}>
                      <SlidersHorizontal className="size-3.5" /> Edit set
                    </Button>
                  </div>
                </div>
                {(() => {
                  const total = setTotal(selectedSet.goals);
                  const over = total > 100;
                  return (
                    <div className="mt-3">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-wt-text-muted">Weight of active KPIs</span>
                        <span className={cn("font-mono font-semibold", over ? "text-destructive" : total === 100 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400")}>
                          {total}% of 100%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-wt-surface-3">
                        <div
                          className={cn("h-full rounded-full transition-[width] duration-500", over ? "bg-destructive" : total === 100 ? "bg-emerald-500" : "bg-amber-500")}
                          style={{ width: `${Math.min(100, total)}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </header>

              {groupKpisByParameter(selectedSet.goals).map((param) => (
                <div key={param.parameter ?? "_none"} className="overflow-hidden rounded-2xl border border-wt-border bg-wt-surface-1">
                  {hasKpiParameters(selectedSet.goals) ? (
                    <div className="flex items-center justify-between gap-3 border-b border-wt-border bg-wt-surface-2/50 px-4 py-2.5">
                      <span className="text-sm font-semibold text-wt-text">{param.parameter ?? "No parameter"}</span>
                      <span className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-wt-text-muted">{formatWeight(param.weight)}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setEditingSet(selectedSet)}
                          aria-label={`Edit parameter ${param.parameter ?? "(none)"} and its weights`}
                        >
                          <Pencil className="size-3" />
                        </Button>
                      </span>
                    </div>
                  ) : null}
                  <ul className="divide-y divide-wt-border">
                    {param.items.map((row) => (
                      <li key={row.id} className="group/kpi flex items-start gap-3 px-4 py-3">
                        <span className="mt-0.5 w-11 shrink-0 rounded-md bg-wt-surface-2 py-0.5 text-center font-mono text-[11px] font-semibold text-wt-text">
                          {formatWeight(row.weightage)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-wt-text">
                            {row.kpi_name}
                            {!row.active ? (
                              <Badge variant="secondary" className="ml-1.5 align-middle">
                                Inactive
                              </Badge>
                            ) : null}
                          </p>
                          {row.evaluation_criteria ? <p className="mt-0.5 line-clamp-2 text-xs text-wt-text-muted">{row.evaluation_criteria}</p> : null}
                        </div>
                        <div className="flex shrink-0 gap-0.5 opacity-70 transition-opacity group-hover/kpi:opacity-100 md:opacity-0 md:focus-within:opacity-100">
                          <Button type="button" variant="ghost" size="icon-sm" onClick={() => openEdit(row)} aria-label={`Edit ${row.kpi_name}`}>
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(row)} aria-label={`Delete ${row.kpi_name}`}>
                            <Trash2 className="size-3.5 text-rose-600" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ) : (
            <EmptyState title="No KPIs yet" description="Add the first KPI, or import a CSV, to get started." className="py-12" />
          )}
        </div>
      )}

      <WtFormDialog
        open={Boolean(dialog)}
        title={dialog?.mode === "edit" ? "Edit KPI" : "Add KPI"}
        onClose={closeDialog}
        onSubmit={() => void submit()}
        submitLabel={dialog?.mode === "edit" ? "Save Changes" : "Add KPI"}
        loading={saving}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SelectField
              label="Band"
              value={form.bandId}
              onChange={(v) => setForm((f) => ({ ...f, bandId: v, designation: "" }))}
              options={bandOptions}
              placeholder="Select band"
              required
            />
            <SelectField
              label="Department"
              value={form.department}
              onChange={(v) => setForm((f) => ({ ...f, department: v, designation: "" }))}
              options={departmentOptions}
              placeholder="Select department"
              required
            />
          </div>
          <DesignationCombobox
            bandId={formBandId}
            department={form.department}
            value={form.designation}
            onChange={(v) => setForm((f) => ({ ...f, designation: v }))}
            disabled={!formBandId || !form.department}
            canCreate
            required
          />
          <InputField
            label="KPI Name"
            value={form.kpiName}
            onChange={(v) => setForm((f) => ({ ...f, kpiName: v }))}
            required
            placeholder="e.g. Code Quality"
          />
          <InputField
            label="Parameter"
            value={form.parameter}
            onChange={(v) => setForm((f) => ({ ...f, parameter: v }))}
            placeholder="e.g. Technical Excellence"
            description="The group this KPI rolls up to. A parameter's weight is the sum of its KPIs' weights."
          />
          <TextAreaField
            label="Evaluation Criteria"
            value={form.evaluationCriteria}
            onChange={(v) => setForm((f) => ({ ...f, evaluationCriteria: v }))}
            placeholder="What meeting this KPI looks like (optional)"
            rows={3}
          />
          <InputField
            label="Weightage (%)"
            value={form.weightage}
            onChange={(v) => setForm((f) => ({ ...f, weightage: v }))}
            type="number"
            required
            description="This KPI's share of the total: greater than 0, up to 100."
          />
          <label className="flex items-center gap-2 text-sm text-wt-text">
            <Checkbox
              checked={form.active}
              onCheckedChange={(v) => setForm((f) => ({ ...f, active: Boolean(v) }))}
            />
            Active
          </label>
          {formError ? (
            <p className="text-sm text-destructive" role="alert">
              {formError}
            </p>
          ) : null}
        </div>
      </WtFormDialog>

      {editingSet ? (
        <KpiSetEditorDialog
          key={editingSet.key}
          open
          title={`${editingSet.label} · ${bandNameById.get(editingSet.bandId) ?? `Band ${editingSet.bandId}`} · ${editingSet.department}`}
          designation={editingSet.label}
          goals={editingSet.goals}
          onClose={() => setEditingSet(null)}
          onSaved={() => {
            setEditingSet(null);
            refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this KPI?"
        description={
          deleteTarget
            ? `"${deleteTarget.kpi_name}" for ${deleteTarget.designation} will be removed. This can't be undone.`
            : ""
        }
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
