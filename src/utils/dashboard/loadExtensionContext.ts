import { hrmsService } from "@/services/hrms.service";
import {
  findActiveAllocationForExtension,
  findExtensionAllocationContext,
  mergeExtensionContextWithAllocationRow,
  normalizeAllocationExtensionContext,
  type AllocationExtensionContext,
  type AllocationExtensionContextQuery,
  type ManagerExtensionProject,
} from "@/utils/allocationExtension";
import { parseEmployeeAllocationsResponse } from "@/utils/allocationList";

/** The project chosen in the form: a code, or an id when it has no code. */
export function findExtensionProject(projects: readonly ManagerExtensionProject[], value: string): ManagerExtensionProject | undefined {
  const chosen = value.trim();
  if (!chosen) return undefined;
  return /^\d+$/.test(chosen) ? projects.find(({ id }) => id === Number(chosen)) : projects.find(({ code }) => code.toLowerCase() === chosen.toLowerCase());
}

async function fetchContext(query: AllocationExtensionContextQuery): Promise<AllocationExtensionContext | null> {
  try {
    const { data } = (await hrmsService.getAllocationExtensionContext(query)) as { data?: unknown };
    return data && typeof data === "object" ? normalizeAllocationExtensionContext(data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** When someone's allocation ends now. Older projects lack a code or a date in one place or another, so each source is tried in turn. */
export async function loadExtensionContext(query: AllocationExtensionContextQuery, projectValue: string, projects: ManagerExtensionProject[]): Promise<AllocationExtensionContext | null> {
  let context = await fetchContext(query);
  const project = findExtensionProject(projects, projectValue);
  if (!context?.current_end_date && project?.id && query.projectId == null) context = (await fetchContext({ userEmail: query.userEmail, projectId: project.id })) ?? context;
  if (!context?.current_end_date) context = findExtensionAllocationContext(projects, query.userEmail, projectValue) ?? context;
  if (context?.current_end_date) return context;
  try {
    const own = parseEmployeeAllocationsResponse(await hrmsService.getEmployeeAllocations({ userEmail: query.userEmail }));
    const row = findActiveAllocationForExtension(own?.allocations ?? [], projectValue);
    return row ? mergeExtensionContextWithAllocationRow(context, row, { userEmail: query.userEmail, projectValue }, projects) : context;
  } catch {
    return context;
  }
}
