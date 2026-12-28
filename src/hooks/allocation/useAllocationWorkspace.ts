"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";

import { ApiError } from "@/api/error";
import type { AllocationTab } from "@/constants/allocationView";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAllocationForecast } from "@/hooks/allocation/useAllocationForecast";
import { useAllocationOnboardDirectory } from "@/hooks/allocation/useAllocationOnboardDirectory";
import { useAllocationRecords } from "@/hooks/allocation/useAllocationRecords";
import { useHrProjects } from "@/hooks/allocation/useHrProjects";
import { usePersonAllocations } from "@/hooks/allocation/usePersonAllocations";
import { useAllocationPercentages } from "@/hooks/useAllocationPercentages";
import { useProjectTypes } from "@/hooks/useProjectTypes";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";
import { formatActionErrorMessage, formatActionSuccessMessage } from "@/utils/actionToast";
import { talentPoolAllocatePrefill } from "@/utils/allocationDefaults";
import { allocationFormFromRow } from "@/utils/allocationFormFromRow";
import { createEmptyAllocationForm } from "@/utils/allocationFormState";
import { toAllocationItems } from "@/utils/allocationItems";
import { allocationRowId, isListedAllocationRowInEffect, isTalentPoolBenchRow, withTalentPoolLabel } from "@/utils/allocationList";
import { invalidateAllocationDependentQueries } from "@/utils/allocationQueryInvalidation";
import { allocationRowEmail } from "@/utils/allocationRows";
import { toRows } from "@/utils/apiRows";
import { projectTypeFilterOptions, projectTypeLabelByCode } from "@/utils/projectTypes";

const TABS_FROM_URL: readonly AllocationTab[] = ["project", "allocate", "people", "list"];

async function fetchAllocationRoles(): Promise<string[]> {
  const res = await hrmsService.getAllocationRoles({});
  return [...new Set(toRows(res.data ?? res).map((row) => String(row.name ?? row.role ?? "").trim()).filter(Boolean))].sort();
}

/** Everything the staffing workspace needs: its data, the open tab and form, and the actions on an allocation. */
export function useAllocationWorkspace(allowed: boolean, ready: boolean) {
  const client = useQueryClient();
  const router = useRouter();
  const params = useSearchParams();
  const handled = useRef<{ email: string | null; create: boolean }>({ email: null, create: false });
  // UI state: the open tab, the allocate form with what it starts from, and the allocation waiting for "Deallocate?".
  const [tab, setTab] = useState<AllocationTab>("project");
  const [form, setForm] = useState({ open: false, editingId: "", initial: createEmptyAllocationForm() });
  const [confirming, setConfirming] = useState<AllocationItem | null>(null);
  const [busy, setBusy] = useState(false);

  const projectsQ = useHrProjects(allowed);
  useAllocationOnboardDirectory(allowed);
  const { data: projectTypes } = useProjectTypes(false, allowed);
  const typeLabels = useMemo(() => projectTypeLabelByCode(projectTypes ?? []), [projectTypes]);
  const typeOptions = useMemo(() => projectTypeFilterOptions(projectTypes ?? []).map((option) => (typeof option === "string" ? { value: option, label: option } : option)), [projectTypes]);
  const { data: roles } = useQuery({ queryKey: ["allocation", "roles"], enabled: allowed, queryFn: fetchAllocationRoles });
  const { data: percentOptions } = useAllocationPercentages(form.initial.role, allowed && Boolean(form.initial.role.trim()));
  const recordsWanted = allowed && ready && tab !== "project";
  const records = useAllocationRecords(recordsWanted);
  const forecast = useAllocationForecast(recordsWanted && tab === "list");
  const person = usePersonAllocations();

  const openForm = (initial = createEmptyAllocationForm(), editingId = "") => setForm({ open: true, editingId, initial });

  // A link from the talent pool or comp-off names a person: open the form for them, once per address.
  const linkedEmail = params.get("employeeEmail")?.trim() || params.get("userEmail")?.trim() || null;
  useEffect(() => {
    if (!allowed || handled.current.email === linkedEmail) return;
    handled.current.email = linkedEmail;
    if (!linkedEmail) return;
    setTab("allocate");
    setForm({ open: true, editingId: "", initial: { ...createEmptyAllocationForm(), ...talentPoolAllocatePrefill(linkedEmail) } });
  }, [allowed, linkedEmail]);

  // Links can also name the tab. Projects come from WK Business, so an old "create a project" link lands on the list.
  const linkedTab = params.get("tab")?.trim().toLowerCase() as AllocationTab | undefined;
  const wantsCreate = ["1", "true"].includes(params.get("createProject")?.trim() ?? "");
  useEffect(() => {
    if (!allowed) return;
    if (linkedTab && TABS_FROM_URL.includes(linkedTab)) setTab(linkedTab);
    if (!wantsCreate) {
      handled.current.create = false;
      return;
    }
    if (handled.current.create) return;
    handled.current.create = true;
    setTab("project");
    router.replace(DASHBOARD_ROUTES.allocation, { scroll: false });
  }, [allowed, linkedTab, wantsCreate, router]);

  /** Ends one allocation; the API rebuilds the person's talent-pool share. */
  const deallocate = async (row: AllocationRecord) => {
    const id = allocationRowId(row);
    if (!id) return;
    setBusy(true);
    try {
      await hrmsService.deleteAllocation(id);
      records.drop(id);
      invalidateAllocationDependentQueries(client);
      showSuccessToast(formatActionSuccessMessage("Deallocate"));
    } catch (error) {
      showErrorToast(formatActionErrorMessage("Deallocate", error instanceof ApiError || error instanceof Error ? error.message : ""));
    } finally {
      setBusy(false);
    }
  };

  // People with free time today, the most free first.
  const available = useMemo(
    () =>
      toAllocationItems(records.rows.filter((row) => isTalentPoolBenchRow(row) && isListedAllocationRowInEffect(row, "current"))).sort(
        (a, b) => (b.percent ?? 0) - (a.percent ?? 0) || a.name.localeCompare(b.name)
      ),
    [records.rows]
  );

  return {
    tab,
    setTab,
    projectsQ,
    projects: projectsQ.data?.rawRows ?? NO_ROWS,
    projectOptions: projectsQ.data?.pickerRows ?? [],
    typeLabels,
    typeOptions,
    roles: roles ?? NO_ROLES,
    percentOptions: percentOptions ?? [],
    records,
    forecast,
    person,
    available,
    busy,
    form,
    startAllocation: () => openForm(),
    closeForm: () => setForm({ open: false, editingId: "", initial: createEmptyAllocationForm() }),
    onSaved: async () => {
      invalidateAllocationDependentQueries(client);
      setTab("list");
    },
    edit: (row: AllocationRecord) => openForm(allocationFormFromRow(row), allocationRowId(row)),
    /** For someone from the talent pool: who and Deployable are filled in; billing is left for HR to choose. */
    allocate: (row: AllocationRecord) => {
      const email = allocationRowEmail(row);
      if (email) openForm({ ...createEmptyAllocationForm(), ...talentPoolAllocatePrefill(email) });
    },
    confirming,
    askDeallocate: (row: AllocationRecord) => setConfirming(toAllocationItems([withTalentPoolLabel(row)])[0]),
    cancelDeallocate: () => setConfirming(null),
    deallocate,
  };
}

const NO_ROWS: AllocationRecord[] = [];
const NO_ROLES: string[] = [];

export type AllocationWorkspaceState = ReturnType<typeof useAllocationWorkspace>;
