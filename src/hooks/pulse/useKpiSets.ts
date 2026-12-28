"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { KpiDefinitionItem } from "@/types/kpi";
import type { BandListItem, DepartmentListItem } from "@/types/masters";

/** The KPIs of one designation in one band and department. */
export interface KpiSet { key: string; label: string; bandId: number; department: string; goals: KpiDefinitionItem[] }

const normKey = (value: string) => value.trim().toLowerCase() || "unassigned";
const kpiSetKey = (row: KpiDefinitionItem) => `${normKey(row.designation)}||${row.band_id}||${normKey(row.department)}`;
/** The weight of a set's active KPIs; inactive ones aren't rated, so they don't count toward the 100%. */
export const setTotal = (goals: readonly KpiDefinitionItem[]) =>
  Math.round(goals.reduce((sum, row) => sum + (row.active ? Number(row.weightage) || 0 : 0), 0) * 10) / 10;

/** Every KPI set by role, with the search and the two filters above it. */
export function useKpiSets() {
  const [bands, setBands] = useState<BandListItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentListItem[]>([]);
  // The two lists the filters and the form choose from.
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

  // Say so once when the load fails; the panel offers "Try again".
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
  // can carry a different KPI set in each band it spans. A search picks the sets; each stays whole, because its weight
  // total and the set editor are only right with all of its KPIs.
  const sets = useMemo(() => {
    const map = new Map<string, KpiSet>();
    const found = new Set(filtered.map(kpiSetKey));
    for (const row of allRows) {
      const label = row.designation.trim() || "Unassigned";
      const key = kpiSetKey(row);
      if (!found.has(key)) continue;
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
  }, [allRows, filtered, bandNameById]);

  // UI-only: the set beside the list, the first one until another is chosen.
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const filtering = Boolean(searchQuery.trim() || filterBandId || filterDepartment);

  return {
    status, refresh, sets, kpiCount: sets.reduce((count, set) => count + set.goals.length, 0), isEmpty: allRows.length === 0, filtering,
    // This is the check HR relies on before opening a review window.
    overweight: sets.filter((set) => setTotal(set.goals) > 100),
    selected: sets.find((set) => set.key === selectedKey) ?? sets[0] ?? null,
    select: setSelectedKey,
    bandName: (id: number) => bandNameById.get(id) ?? `Band ${id}`,
    bandOptions: bands.filter((b) => b.name).map((b) => ({ value: String(b.id), label: b.name as string })),
    departmentOptions: departments.map((d) => ({ value: d.name, label: d.name })),
    searchQuery, setSearchQuery, filterBandId, setFilterBandId, filterDepartment, setFilterDepartment,
    clearFilters: () => { setSearchQuery(""); setFilterBandId(""); setFilterDepartment(""); },
  };
}

export type KpiSetsState = ReturnType<typeof useKpiSets>;
