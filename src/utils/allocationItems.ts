import { ALLOCATION_STATUS_OPTIONS, ALLOCATION_TYPE_OPTIONS } from "@/constants/allocationOptions";
import type { AllocationItem, AllocationRecord } from "@/types/allocationView";
import { TALENT_POOL_PROJECT_LABEL, isDeallocatedAllocationRow, isEditableAllocationRow, isTalentPoolBenchRow } from "@/utils/allocationList";
import { resolveAllocatedPercentFromRow } from "@/utils/allocationPercent";
import { allocationTimeline } from "@/utils/allocationTimeline";
import { allocationProjectDisplayName } from "@/utils/dashboard/allocationDisplay";
import { buildPeopleAllocationRows, type PeopleAllocationRow } from "@/utils/peopleAllocations";
import { formatUiStatusLabel } from "@/utils/statusLabel";

const TYPE_LABELS = new Map<string, string>(ALLOCATION_TYPE_OPTIONS.map((o) => [o.value, o.label]));
const BILLING_LABELS = new Map<string, string>(ALLOCATION_STATUS_OPTIONS.map((o) => [o.value, o.label]));

const labelOf = (labels: Map<string, string>, code: string) => (code ? labels.get(code) ?? formatUiStatusLabel(code) : "");

export function toAllocationItem(raw: AllocationRecord, row: PeopleAllocationRow, today: Date = new Date()): AllocationItem {
  const bench = isTalentPoolBenchRow(raw) || row.project_name === TALENT_POOL_PROJECT_LABEL;
  const timeline = allocationTimeline(row.start_date, row.end_date, today);
  return {
    id: row.id,
    name: row.employee_name || row.employee_email,
    email: row.employee_email,
    role: row.role,
    project: bench ? TALENT_POOL_PROJECT_LABEL : row.project_name || allocationProjectDisplayName(raw),
    client: row.client_name,
    percent: resolveAllocatedPercentFromRow(raw),
    type: labelOf(TYPE_LABELS, row.allocation_type),
    billing: labelOf(BILLING_LABELS, row.billing_status),
    start: row.start_date,
    end: row.end_date,
    // Deallocated or replaced early: over, whatever its end date says.
    timeline: isDeallocatedAllocationRow(raw) ? { ...timeline, percent: 100, label: "Ended", tone: "quiet", daysLeft: null } : timeline,
    bench,
    editable: isEditableAllocationRow(raw),
    raw,
  };
}

export function toAllocationItems(rows: readonly AllocationRecord[], projects: readonly AllocationRecord[] = []): AllocationItem[] {
  const shown = buildPeopleAllocationRows(rows, projects);
  return rows.map((raw, index) => toAllocationItem(raw, shown[index]));
}
