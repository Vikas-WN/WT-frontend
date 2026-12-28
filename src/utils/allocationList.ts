import { toRows } from "@/utils/apiRows";
import { formatApiDate, normalizeToApiDate, parseApiDate } from "@/utils/apiDate";
import { allocationTimeline } from "@/utils/allocationTimeline";
import { isTalentPoolWindowInEffect } from "@/utils/talentPoolWindow";

const DEALLOCATED_STATUS_EXACT = new Set([
  "DEALLOCATED",
  "DE_ALLOCATED",
  "ENDED",
  "INACTIVE",
  "TERMINATED",
  "CLOSED",
  "COMPLETED",
  "CANCELLED",
  "CANCELED",
]);

export function allocationRowId(row: Record<string, unknown>): string {
  return String(row.id ?? row.allocation_id ?? row.allocationId ?? "").trim();
}

/** Normalized allocation row status from GET /allocation. */
export function allocationRowStatus(row: Record<string, unknown>): string {
  return String(
    row.allocation_status ??
      row.allocationStatus ??
      row.status ??
      row.allocation_state ??
      row.allocationState ??
      ""
  )
    .trim()
    .toUpperCase();
}

/** `recordStatus` from GET /allocation (ACTIVE | SUPERSEDED | DEALLOCATED). */
export function allocationRecordStatus(row: Record<string, unknown>): string {
  return String(row.record_status ?? row.recordStatus ?? "")
    .trim()
    .toUpperCase();
}

/** Grey row: superseded history kept in main list when includeSuperseded=true. */
export function isSupersededAllocationRow(row: Record<string, unknown>): boolean {
  if (allocationRecordStatus(row) === "SUPERSEDED") return true;
  const replacedBy = row.replaced_by_allocation_id ?? row.replacedByAllocationId;
  const hasReplacement =
    replacedBy != null && replacedBy !== "" && Number(replacedBy) > 0;
  if (!hasReplacement) return false;
  const isActive = row.is_active ?? row.isActive;
  return isActive === false || isActive === "false" || isActive === 0 || isActive === "0";
}

/** Only ACTIVE rows can be edited or soft-deleted from the main list. */
export function isEditableAllocationRow(row: Record<string, unknown>): boolean {
  if (isSupersededAllocationRow(row)) return false;
  if (isDeallocatedAllocationRow(row)) return false;
  if (allocationRecordStatus(row) === "DEALLOCATED") return false;
  return true;
}

function allocationUserProjectKey(row: Record<string, unknown>): string {
  const userId = String(row.user_id ?? row.userId ?? "").trim();
  const email = String(
    row.employee_email ?? row.employeeEmail ?? row.email ?? ""
  )
    .trim()
    .toLowerCase();
  const project = String(row.project_code ?? row.projectCode ?? "")
    .trim()
    .toUpperCase();
  const userKey = userId || email;
  if (!userKey || !project) return "";
  return `${userKey}::${project}`;
}

/**
 * Edit-allocation supersedes the old row (deactivated) and creates a new active row.
 * Hide ended history when an active assignment exists for the same employee + project.
 */
export function hideDeallocatedRowsWithActiveSuccessor(
  rows: Array<Record<string, unknown>>
): Array<Record<string, unknown>> {
  const activeKeys = new Set<string>();
  for (const row of rows) {
    if (isDeallocatedAllocationRow(row)) continue;
    const key = allocationUserProjectKey(row);
    if (key) activeKeys.add(key);
  }
  return rows.filter((row) => {
    if (!isDeallocatedAllocationRow(row)) return true;
    const key = allocationUserProjectKey(row);
    if (!key) return true;
    return !activeKeys.has(key);
  });
}

export const ALLOCATION_LIST_DEFAULT_SORT_ID = "project_end_asc";

function allocationListProjectKey(row: Record<string, unknown>): string {
  return String(
    row.project_name ??
      row.projectName ??
      row.allocated_project ??
      row.project_code ??
      row.projectCode ??
      ""
  )
    .trim()
    .toLowerCase();
}

function allocationListBillingKey(row: Record<string, unknown>): string {
  return String(row.billing_status ?? row.billingStatus ?? "")
    .trim()
    .toLowerCase();
}

function allocationListTypeKey(row: Record<string, unknown>): string {
  return String(row.allocation_type ?? row.allocationType ?? "")
    .trim()
    .toLowerCase();
}

function allocationListEndDateKey(row: Record<string, unknown>): number {
  return parseApiDate(String(row.end_date ?? row.endDate ?? ""))?.getTime() ?? Number.POSITIVE_INFINITY;
}

function compareAllocationListSuperseded(
  a: Record<string, unknown>,
  b: Record<string, unknown>
): number {
  const aSup = isSupersededAllocationRow(a) ? 1 : 0;
  const bSup = isSupersededAllocationRow(b) ? 1 : 0;
  return aSup - bSup;
}

/** Default list order: project asc, then end date asc. Superseded rows last. */
export function sortAllocationListForDisplay(
  rows: Array<Record<string, unknown>>,
  sortId: string = ALLOCATION_LIST_DEFAULT_SORT_ID
): Array<Record<string, unknown>> {
  const id = sortId.trim() || ALLOCATION_LIST_DEFAULT_SORT_ID;
  return [...rows].sort((a, b) => {
    const supersededCmp = compareAllocationListSuperseded(a, b);
    if (supersededCmp !== 0) return supersededCmp;

    if (id.startsWith("billing_status")) {
      let cmp = allocationListBillingKey(a).localeCompare(allocationListBillingKey(b));
      if (cmp === 0) cmp = allocationListProjectKey(a).localeCompare(allocationListProjectKey(b));
      if (cmp === 0) cmp = allocationListEndDateKey(a) - allocationListEndDateKey(b);
      return id.endsWith("_desc") ? -cmp : cmp;
    }

    if (id.startsWith("allocation_type")) {
      let cmp = allocationListTypeKey(a).localeCompare(allocationListTypeKey(b));
      if (cmp === 0) cmp = allocationListProjectKey(a).localeCompare(allocationListProjectKey(b));
      if (cmp === 0) cmp = allocationListEndDateKey(a) - allocationListEndDateKey(b);
      return id.endsWith("_desc") ? -cmp : cmp;
    }

    const projectCmp = allocationListProjectKey(a).localeCompare(allocationListProjectKey(b));
    const endCmp = allocationListEndDateKey(a) - allocationListEndDateKey(b);
    if (id === "project_desc") {
      if (projectCmp !== 0) return -projectCmp;
      return endCmp;
    }
    if (projectCmp !== 0) return projectCmp;
    return endCmp;
  });
}

import { resolveAllocatedPercentFromRow } from "@/utils/allocationPercent";

const SYSTEM_PROJECT_CODES = new Set(["BENCH", "GLOBAL"]);

function allocationProjectCode(row: Record<string, unknown>): string {
  const nested =
    row.project && typeof row.project === "object" && !Array.isArray(row.project)
      ? (row.project as Record<string, unknown>)
      : null;
  return String(
    row.project_code ??
      row.projectCode ??
      row.allocated_project ??
      nested?.project_code ??
      nested?.projectCode ??
      ""
  )
    .trim()
    .toUpperCase();
}

/** True when the row is a bench/global capacity filler, not a client project allocation. */
export function isSystemProjectAllocationRow(row: Record<string, unknown>): boolean {
  const code = allocationProjectCode(row);
  if (SYSTEM_PROJECT_CODES.has(code)) return true;
  const name = String(row.project_name ?? row.projectName ?? "")
    .trim()
    .toUpperCase();
  return name === "BENCH";
}

/** Shown instead of "BENCH" in the allocation lists: the bench project is the talent pool's free capacity. */
export const TALENT_POOL_PROJECT_LABEL = "Talent pool";

/** A row on the BENCH project — someone's free capacity, i.e. the talent pool. */
export function isTalentPoolBenchRow(row: Record<string, unknown>): boolean {
  if (allocationProjectCode(row) === "BENCH") return true;
  return String(row.project_name ?? row.projectName ?? "").trim().toUpperCase() === "BENCH";
}

/** Employee statuses that mean the person has left: their allocations belong in history. */
const LEFT_EMPLOYEE_STATUSES = new Set(["OFFBOARDED", "INACTIVE", "DELETED"]);

/**
 * An allocation that is over: deallocated or superseded, marked inactive, past its end date, of type OFFBOARDED, or
 * belonging to someone who has left (offboarded / inactive). These go under History instead of the current lists.
 */
export function isHistoryAllocationRow(row: Record<string, unknown>, today: Date = new Date()): boolean {
  if (!isEditableAllocationRow(row)) return true;
  if (row.is_active === false || row.isActive === false) return true;
  if (String(row.allocation_type ?? row.allocationType ?? "").trim().toUpperCase() === "OFFBOARDED") return true;
  const employeeStatus = String(row.employee_status ?? row.employeeStatus ?? "").trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (LEFT_EMPLOYEE_STATUSES.has(employeeStatus)) return true;
  const end = parseApiDate(String(row.end_date ?? row.endDate ?? ""));
  if (!end) return false;
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return end.getTime() < startOfToday.getTime();
}

export type AllocationListView = "current" | "history";

/**
 * Rows for the HR allocation lists.
 * - current: live client-project allocations plus people's current talent-pool (BENCH) rows.
 * - history: client-project allocations that are over (see isHistoryAllocationRow).
 * GLOBAL rows never show, and talent-pool rows never go to history (old free-capacity rows are just noise).
 */
export function isListedAllocationRow(
  row: Record<string, unknown>,
  view: AllocationListView = "current",
  today: Date = new Date()
): boolean {
  const history = isHistoryAllocationRow(row, today);
  if (isSystemProjectAllocationRow(row)) return view === "current" && isTalentPoolBenchRow(row) && !history;
  return view === "history" ? history : !history;
}

/**
 * Rows for the HR allocation lists, with talent-pool rows only while they're in effect today. Same as
 * `isListedAllocationRow` (kept) except a talent-pool row that starts in the future — the free time after a project
 * ends — is no longer shown under Current, so someone just allocated from the talent pool doesn't still appear in it.
 */
export function isListedAllocationRowInEffect(
  row: Record<string, unknown>,
  view: AllocationListView = "current",
  today: Date = new Date()
): boolean {
  if (view === "current" && isTalentPoolBenchRow(row)) {
    const start = parseApiDate(String(row.start_date ?? row.startDate ?? ""));
    const end = parseApiDate(String(row.end_date ?? row.endDate ?? ""));
    if (!isTalentPoolWindowInEffect(start, end, today)) return false;
  }
  return isListedAllocationRow(row, view, today);
}

/** Talent-pool rows read "Talent pool" instead of the internal BENCH project name. */
export function withTalentPoolLabel(row: Record<string, unknown>): Record<string, unknown> {
  return isTalentPoolBenchRow(row) ? { ...row, project_name: TALENT_POOL_PROJECT_LABEL } : row;
}

/** Talent-pool billing label on a real project — still counts toward allocated %. */
export function isTalentPoolBillingAllocationRow(row: Record<string, unknown>): boolean {
  const billing = String(row.billing_status ?? row.billingStatus ?? "")
    .trim()
    .toUpperCase()
    .replace(/-/g, "_")
    .replace(/ /g, "_");
  return billing === "TALENT_POOL";
}

function isCountableProjectAllocationRow(row: Record<string, unknown>): boolean {
  if (isSystemProjectAllocationRow(row)) return false;
  if (isSupersededAllocationRow(row) || isDeallocatedAllocationRow(row)) return false;
  return true;
}

/** Sum allocation % on real projects only (excludes BENCH/GLOBAL filler rows). */
export function sumProjectAllocatedPercent(rows: Array<Record<string, unknown>>): number {
  let total = 0;
  for (const row of rows) {
    if (!isCountableProjectAllocationRow(row)) continue;
    const pct = resolveAllocatedPercentFromRow(row);
    if (pct != null && Number.isFinite(pct)) total += pct;
  }
  return total;
}

/**
 * The project % on the busiest day of `[rangeStart, rangeEnd]` (inclusive); an empty rangeEnd means open-ended. This is
 * how the server counts: projects that follow each other don't add up. Bench/GLOBAL never count, that capacity is free.
 */
export function busiestDayProjectPercent(
  rows: Array<Record<string, unknown>>,
  rangeStart: string,
  rangeEnd: string | null
): number {
  const start = parseApiDate(rangeStart)?.getTime();
  const end = rangeEnd ? parseApiDate(rangeEnd)?.getTime() : Number.POSITIVE_INFINITY;
  if (start == null || end == null) return sumProjectAllocatedPercent(rows);

  const spans = rows.filter(isCountableProjectAllocationRow).flatMap((row) => {
    const from = parseApiDate(String(row.start_date ?? row.startDate ?? ""))?.getTime();
    const percent = resolveAllocatedPercentFromRow(row);
    if (from == null || percent == null || !Number.isFinite(percent)) return [];
    const until = parseApiDate(String(row.end_date ?? row.endDate ?? ""))?.getTime() ?? Number.POSITIVE_INFINITY;
    return from <= end && until >= start ? [{ from, until, percent }] : [];
  });
  // The total only goes up on a day something starts, so those days and the first one are enough.
  const days = [start, ...spans.map((span) => span.from).filter((from) => from > start)];
  return Math.max(...days.map((day) => spans.reduce((used, span) => (span.from <= day && span.until >= day ? used + span.percent : used), 0)));
}

export function filterAllocationListBySearch(
  rows: Array<Record<string, unknown>>,
  query: string
): Array<Record<string, unknown>> {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((row) => {
    const haystack = [
      row.project_name,
      row.projectName,
      row.project_code,
      row.projectCode,
      row.allocated_project,
      row.employee_name,
      row.employeeName,
      row.employee_email,
      row.employeeEmail,
      row.email,
      row.role,
      row.allocation_type,
      row.allocationType,
      row.billing_status,
      row.billingStatus,
      row.start_date,
      row.startDate,
      row.end_date,
      row.endDate,
      row.allocation_status,
      row.allocationStatus,
      row.status,
    ]
      .map((value) => String(value ?? "").toLowerCase())
      .join(" ");
    return haystack.includes(q);
  });
}

export type AllocationProjectGroup = {
  projectKey: string;
  projectCode: string;
  projectName: string;
  rows: Array<Record<string, unknown>>;
};

/** Group allocation rows under their project (preserves row order within each group). */
export function groupAllocationsByProject(
  rows: Array<Record<string, unknown>>
): AllocationProjectGroup[] {
  const groups = new Map<string, AllocationProjectGroup>();

  for (const row of rows) {
    const nested =
      row.project && typeof row.project === "object" && !Array.isArray(row.project)
        ? (row.project as Record<string, unknown>)
        : null;
    let projectCode = String(
      row.project_code ?? row.projectCode ?? nested?.project_code ?? nested?.projectCode ?? ""
    )
      .trim()
      .toUpperCase();
    const projectNameFromRow = String(
      row.project_name ?? row.projectName ?? nested?.project_name ?? nested?.projectName ?? ""
    ).trim();
    const allocated = String(row.allocated_project ?? "").trim();
    if (!projectCode && allocated.includes("—")) {
      projectCode = (allocated.split("—")[0] ?? "").trim().toUpperCase();
    }
    const projectName =
      projectNameFromRow ||
      (allocated.includes("—")
        ? allocated.split("—").slice(1).join("—").trim()
        : allocated && allocated.toUpperCase() !== projectCode
          ? allocated
          : "") ||
      projectCode ||
      "Unknown project";
    const projectKey = projectCode || projectName.toLowerCase() || "unknown";

    const existing = groups.get(projectKey);
    if (existing) {
      existing.rows.push(row);
      if (!existing.projectCode && projectCode) existing.projectCode = projectCode;
      if (
        existing.projectName === "Unknown project" ||
        (projectNameFromRow && existing.projectName === existing.projectCode)
      ) {
        existing.projectName = projectName;
      }
    } else {
      groups.set(projectKey, {
        projectKey,
        projectCode,
        projectName,
        rows: [row],
      });
    }
  }

  return Array.from(groups.values()).sort((a, b) =>
    a.projectName.localeCompare(b.projectName, undefined, { sensitivity: "base" })
  );
}

export function mergeUniqueAllocationListRows(
  rows: Array<Record<string, unknown>>
): Array<Record<string, unknown>> {
  const seen = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    const id = allocationRowId(row);
    const key = id || JSON.stringify(row);
    if (!seen.has(key)) seen.set(key, row);
  }
  return Array.from(seen.values());
}

export function sortAllocationListRows(
  rows: Array<Record<string, unknown>>
): Array<Record<string, unknown>> {
  return sortAllocationListForDisplay(rows, ALLOCATION_LIST_DEFAULT_SORT_ID);
}

export type AllocationUpdateResponse = {
  allocation: Record<string, unknown>;
  previousAllocation: Record<string, unknown>;
};

/** PUT /allocation/{id} — new active row + superseded previous row. */
export function parseAllocationUpdateResponse(res: unknown): AllocationUpdateResponse | null {
  const data = (res as { data?: unknown })?.data ?? res;
  if (!data || typeof data !== "object") return null;
  const o = data as Record<string, unknown>;
  const allocation = o.allocation;
  if (!allocation || typeof allocation !== "object") return null;
  const previous = o.previousAllocation ?? o.previous_allocation;
  return {
    allocation: allocation as Record<string, unknown>,
    previousAllocation:
      previous && typeof previous === "object"
        ? (previous as Record<string, unknown>)
        : {},
  };
}

/** Merge PUT response into list before refetch (optional optimistic update). */
export function mergeAllocationListAfterUpdate(
  rows: Array<Record<string, unknown>>,
  update: AllocationUpdateResponse,
  editedAllocationId: string
): Array<Record<string, unknown>> {
  const prevId =
    allocationRowId(update.previousAllocation) || editedAllocationId.trim();
  const newId = allocationRowId(update.allocation);

  let next = rows.map((row) => {
    const id = allocationRowId(row);
    if (id && id === prevId) {
      return {
        ...row,
        ...update.previousAllocation,
        recordStatus: "SUPERSEDED",
        record_status: "SUPERSEDED",
        isActive: false,
        is_active: false,
      };
    }
    if (newId && id === newId) {
      return { ...row, ...update.allocation };
    }
    return row;
  });

  if (prevId && !next.some((r) => allocationRowId(r) === prevId)) {
    next = [
      ...next,
      {
        ...update.previousAllocation,
        recordStatus: "SUPERSEDED",
        record_status: "SUPERSEDED",
      },
    ];
  }

  if (newId && !next.some((r) => allocationRowId(r) === newId)) {
    next = [...next, update.allocation];
  }

  return sortAllocationListRows(next);
}

/** True when the row represents a ended/deallocated assignment (client filter on GET /allocation). */
export function isDeallocatedAllocationRow(
  row: Record<string, unknown>,
  referenceDate: Date = new Date()
): boolean {
  const status = allocationRowStatus(row);
  if (DEALLOCATED_STATUS_EXACT.has(status)) return true;
  if (
    status.includes("DEALLOC") ||
    status.includes("ENDED") ||
    status.includes("INACTIVE") ||
    status.includes("TERMINAT")
  ) {
    return true;
  }

  const activeRaw = row.active ?? row.is_active ?? row.isActive;
  if (activeRaw === false || activeRaw === "false" || activeRaw === 0 || activeRaw === "0") {
    return true;
  }

  const deallocatedFlag = row.deallocated ?? row.is_deallocated ?? row.isDeallocated;
  if (deallocatedFlag === true || deallocatedFlag === "true" || deallocatedFlag === 1) {
    return true;
  }

  const endRaw = String(
    row.end_date ??
      row.endDate ??
      row.deallocated_at ??
      row.deallocatedAt ??
      row.deallocation_date ??
      row.deallocationDate ??
      ""
  ).trim();
  const endDate = parseApiDate(endRaw);
  if (endDate) {
    const today = new Date(referenceDate);
    today.setHours(0, 0, 0, 0);
    return endDate.getTime() <= today.getTime();
  }

  return false;
}

export function partitionAllocationListRows(rows: Array<Record<string, unknown>>): {
  active: Array<Record<string, unknown>>;
  deallocated: Array<Record<string, unknown>>;
} {
  const active: Array<Record<string, unknown>> = [];
  const deallocated: Array<Record<string, unknown>> = [];
  for (const row of rows) {
    if (isDeallocatedAllocationRow(row)) deallocated.push(row);
    else active.push(row);
  }
  return { active, deallocated };
}

/** Mark a row deallocated locally (e.g. after DELETE when API no longer returns it). */
export function markAllocationRowDeallocated(
  row: Record<string, unknown>,
  at: Date = new Date()
): Record<string, unknown> {
  const endToday = formatApiDate(at);
  const existingEnd = String(row.end_date ?? row.endDate ?? "").trim();
  const endDisplay = existingEnd ? normalizeToApiDate(existingEnd) || endToday : endToday;
  return {
    ...row,
    allocation_status: "DEALLOCATED",
    allocationStatus: "DEALLOCATED",
    status: "DEALLOCATED",
    active: false,
    is_active: false,
    isActive: false,
    deallocated: true,
    end_date: endDisplay,
    endDate: endDisplay,
    deallocated_at: endToday,
    deallocatedAt: endToday,
  };
}

export function isAllocationEndDateOnOrBeforeToday(
  endDate: string | null | undefined,
  referenceDate: Date = new Date()
): boolean {
  const normalized = normalizeToApiDate(String(endDate ?? "").trim());
  if (!normalized) return false;
  const end = parseApiDate(normalized);
  if (!end) return false;
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);
  return end.getTime() <= today.getTime();
}

/** Parse GET /allocation and GET /allocation/active-non-bench list payloads. */
export function parseAllocationListRows(data: unknown): Array<Record<string, unknown>> {  if (!data || typeof data !== "object") return [];
  const o = data as Record<string, unknown>;

  const fromAllocations = toRows(o.allocations);
  if (fromAllocations.length) return fromAllocations;

  const fromItems = toRows(o.items);
  if (fromItems.length) return fromItems;

  return toRows(data);
}

/** Parse GET /allocation/forecasting paginated payloads (items, allocations, etc.). */
export function parseAllocationForecastRows(data: unknown): Array<Record<string, unknown>> {
  return parseAllocationListRows(data);
}

/** Parse GET /allocation/deallocated — data.allocations[] */
export function parseDeallocatedAllocationListRows(data: unknown): Array<Record<string, unknown>> {
  return parseAllocationListRows(data);
}

export type EmployeeAllocationsData = {
  employeeEmail: string;
  employeeName: string;
  userId?: number;
  empId?: string;
  totalElements: number;
  totalAllocatedPercent: number;
  allocations: Array<Record<string, unknown>>;
};

/** Parse GET /allocation/employee — data.allocations[]. */
export function parseEmployeeAllocationsResponse(res: unknown): EmployeeAllocationsData | null {
  const raw = (res as { data?: unknown })?.data ?? res;
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const allocations = Array.isArray(o.allocations)
    ? (o.allocations as Array<Record<string, unknown>>)
    : [];
  const employeeEmail = String(o.employee_email ?? o.employeeEmail ?? "").trim();
  const employeeName = String(o.employee_name ?? o.employeeName ?? "").trim();
  const userIdRaw = o.user_id ?? o.userId;
  const userId =
    userIdRaw !== undefined && userIdRaw !== null && userIdRaw !== ""
      ? Number(userIdRaw)
      : undefined;
  const empId = String(o.emp_id ?? o.empId ?? "").trim() || undefined;
  const totalRaw = o.total_elements ?? o.totalElements ?? allocations.length;
  const totalElements = Number(totalRaw);
  // As of today: what is still to begin is listed, and doesn't count yet.
  const begun = allocations.filter((row) => allocationTimeline(String(row.start_date ?? row.startDate ?? ""), "").tone !== "upcoming");
  const projectTotal = sumProjectAllocatedPercent(begun);
  const totalPercentRaw = o.total_allocated_percent ?? o.totalAllocatedPercent;
  const apiTotal =
    totalPercentRaw !== undefined && totalPercentRaw !== null && totalPercentRaw !== ""
      ? Number(totalPercentRaw)
      : NaN;
  const totalAllocatedPercent = Number.isFinite(projectTotal)
    ? projectTotal
    : Number.isFinite(apiTotal)
      ? apiTotal
      : 0;
  return {
    employeeEmail,
    employeeName,
    userId: Number.isFinite(userId) ? userId : undefined,
    empId,
    totalElements: Number.isFinite(totalElements) ? totalElements : allocations.length,
    totalAllocatedPercent: Number.isFinite(totalAllocatedPercent) ? totalAllocatedPercent : 0,
    allocations,
  };
}

export function allocationTimingLabel(row: Record<string, unknown>, todayIso?: string): "Current" | "Future" {
  const today = todayIso ?? new Date().toISOString().slice(0, 10);
  const start = String(row.start_date ?? row.startDate ?? today).slice(0, 10);
  return start > today ? "Future" : "Current";
}

/** Row returned by DELETE /allocation/{id} (soft-deallocated). */
export function parseDeallocatedAllocationDeleteResponse(
  res: unknown
): Record<string, unknown> | null {
  const data = (res as { data?: unknown })?.data ?? res;
  if (!data || typeof data !== "object") return null;
  const o = data as Record<string, unknown>;
  const email = String(o.employeeEmail ?? o.employee_email ?? "").trim();
  if (email) return o;
  const nested = parseAllocationListRows(o);
  return nested.length === 1 ? nested[0]! : null;
}
