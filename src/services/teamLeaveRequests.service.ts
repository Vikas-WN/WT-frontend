import { hrmsService } from "@/services/hrms.service";
import { compOffService } from "@/services/compOff.service";
import type { LeaveAccess } from "@/hooks/leave/useLeaveAccess";
import { unfilteredLeaveRequestRange } from "@/hooks/leave/useMyLeaveRequests";
import { toPagedRows } from "@/utils/apiRows";
import { mapEarnListRow, normalizeCompOffRequestType } from "@/utils/compOff";
import { filterTeamRequestsForPrimaryManager } from "@/utils/leaveManagerDisplay";
import { applyListSort, LEAVE_REQUEST_SORT_OPTIONS } from "@/utils/listSort";
import { emailsNeedingNameLookup, mapWithConcurrency, NAME_LOOKUP_CONCURRENCY } from "@/utils/requestNameLookups";
import { fetchAllScopedUserRequests, resolveUserRequestId } from "@/utils/userRequest";

export type LeaveRow = Record<string, unknown>;
/** "team" is the routed inbox (for HR: people without a project); "org" the project-allocated side. */
export type TeamScope = "team" | "org";
export type TeamLeaveFilters = { fromDate: string; toDate: string; requestType: string };
export type TeamLeaveList = { rows: LeaveRow[]; truncated: boolean };
type PeopleNames = { idToName: Record<string, string>; emailToName: Record<string, string>; userIdToEmail: Record<string, string> };

/** Both scopes load one wide page and paginate on the client. */
const PAGE_SIZE = 200;
const requestRowKey = (row: LeaveRow) => resolveUserRequestId(row) || String(Math.random());
const uniqueRows = (rows: LeaveRow[]) => Array.from(new Map(rows.map((row) => [requestRowKey(row), row] as const)).values());
const newestFirst = (rows: LeaveRow[]) => applyListSort(rows, "created_desc", LEAVE_REQUEST_SORT_OPTIONS);

function buildUserIdToNameMap(users: Array<Record<string, unknown>>) {
  const map: Record<string, string> = {};
  for (const u of users) {
    const name = String(u.name ?? "").trim();
    if (!name) continue;
    for (const key of ["id", "user_id", "userId", "userID", "emp_id"] as const) {
      const v = u[key];
      if (v != null && v !== "") map[String(v)] = name;
    }
  }
  return map;
}

function buildEmailToNameMap(users: Array<Record<string, unknown>>) {
  const map: Record<string, string> = {};
  for (const u of users) {
    const email = String(u.email ?? "").trim().toLowerCase();
    const name = String(u.name ?? "").trim();
    if (email && name) map[email] = name;
  }
  return map;
}

/** Names for rows that carry none, from the lists this person may already see. */
async function loadPeopleNames(scope: TeamScope, access: LeaveAccess): Promise<PeopleNames> {
  let scopeRows: LeaveRow[] = [];
  if (scope === "team" && access.hasHrAccess) {
    const onboardRes = await hrmsService.getOnboardList({ page: "0", size: "200" });
    scopeRows = toPagedRows(onboardRes.data ?? onboardRes);
  } else if (scope === "team" && access.hasManagerAccess) {
    const detailRes = await hrmsService.getManagerProjectsWithRoles();
    scopeRows = toPagedRows(detailRes.data ?? detailRes);
  }
  const expandedScopeRows = scopeRows.flatMap((row) => {
    const nestedEmployees = Array.isArray(row.employees)
      ? (row.employees as Array<Record<string, unknown>>)
      : [];
    if (!nestedEmployees.length) return [row];
    return nestedEmployees.map((emp) => ({
      ...row,
      email: emp.email ?? emp.user_email ?? emp.userEmail ?? row.email,
      user_email: emp.email ?? emp.user_email ?? emp.userEmail ?? row.user_email,
      name: emp.name ?? emp.employee_name ?? emp.employeeName ?? row.name,
      employee_name: emp.name ?? emp.employee_name ?? emp.employeeName ?? row.employee_name,
      user_id: emp.user_id ?? emp.userId ?? emp.emp_id ?? row.user_id,
      emp_id: emp.emp_id ?? emp.user_id ?? row.emp_id,
    }));
  });
  const idToName = buildUserIdToNameMap(expandedScopeRows);
  const emailToName = buildEmailToNameMap(expandedScopeRows);
  const userIdToEmail: Record<string, string> = {};
  for (const row of expandedScopeRows) {
    const uid = String(row.user_id ?? row.userId ?? row.userID ?? row.id ?? row.emp_id ?? "").trim();
    const email = String(
      row.email ?? row.user_email ?? row.userEmail ?? row.employee_email ?? row.employeeEmail ?? ""
    )
      .trim()
      .toLowerCase();
    if (uid && email) userIdToEmail[uid] = email;
  }
  return { idToName, emailToName, userIdToEmail };
}

async function loadScopeRows(scope: TeamScope, filters: TeamLeaveFilters, access: LeaveAccess): Promise<TeamLeaveList> {
  const { hasHrAccess, hasManagerAccess, hasDmAccess, hasAmAccess, hasPrimaryLeaveInbox, userEmail } = access;
  const selectedFrom = filters.fromDate.trim();
  const selectedTo = filters.toDate.trim();
  const fallbackRange = unfilteredLeaveRequestRange();
  const hasDateFilter = Boolean(selectedFrom && selectedTo);
  const from = hasDateFilter ? selectedFrom : fallbackRange.fromDate;
  const to = hasDateFilter ? selectedTo : fallbackRange.toDate;
  const requestType = filters.requestType || "ALL";

  // Earn requests are not listed on /userRequest (API returns 400). Use /comp-off/earn.
  if (normalizeCompOffRequestType(requestType) === "COMP_OFF_EARN") {
    const managerOnly = !hasHrAccess && (hasManagerAccess || hasDmAccess || hasAmAccess || hasPrimaryLeaveInbox);
    const earnRes = await compOffService.listEarnRequests({
      fromDate: from,
      toDate: to,
      page: 0,
      size: PAGE_SIZE,
      managerOnly: scope === "team" ? managerOnly : false,
    });
    return { rows: newestFirst(compOffService.parseRequestRows(earnRes).map(mapEarnListRow)), truncated: false };
  }

  if (scope === "team") {
    let rows: LeaveRow[] = [];
    let truncated = false;
    const normalizedType = String(requestType || "ALL").trim().toUpperCase();
    // For HR, "Team Requests" is the unallocated / talent-pool side of the split
    // (hrTeamScope). For a manager/DM without HR access it is their *entire*
    // assigned inbox — a request routed to them must show here whether or not the
    // employee is allocated to a client project — so no scope flag is sent and the
    // backend returns the full manager scope.
    const teamTypes =
      normalizedType === "ALL"
        ? (["LEAVE", "OPTIONAL", "WFH", "COMP_OFF", "WFH_EXCEPTION"] as const)
        : ([normalizedType] as const);
    const results = await Promise.all(
      teamTypes.map((type) =>
        fetchAllScopedUserRequests({
          fromDate: from,
          toDate: to,
          requestType: type,
          hrTeamScope: hasHrAccess,
        })
      )
    );
    truncated = results.some((result) => result.truncated);
    const merged = results.flatMap((result) => result.rows);
    rows = uniqueRows(merged);
    rows = filterTeamRequestsForPrimaryManager(rows, {
      actorEmail: userEmail,
      hasHrAccess,
    });
    rows = newestFirst(rows);

    if (normalizedType === "ALL" && (hasManagerAccess || hasDmAccess || hasAmAccess || hasPrimaryLeaveInbox)) {
      try {
        const earnRes = await compOffService.listEarnRequests({
          fromDate: from,
          toDate: to,
          page: 0,
          size: PAGE_SIZE,
          managerOnly: true,
        });
        const earnRows = compOffService.parseRequestRows(earnRes).map(mapEarnListRow);
        if (earnRows.length) {
          rows = newestFirst(uniqueRows([...rows, ...earnRows]));
        }
      } catch {
        /* keep leave/WFH rows */
      }
    }
    return { rows, truncated };
  }

  if (!access.canViewOrgLeaveRequests) return { rows: [], truncated: false };
  const result = await fetchAllScopedUserRequests({ fromDate: from, toDate: to, requestType, orgScope: true });
  return { rows: newestFirst(result.rows), truncated: result.truncated };
}

/** The requests of one scope, each with the name to show for the person (`employee_display`). */
export async function loadTeamLeaveRequests(scope: TeamScope, filters: TeamLeaveFilters, access: LeaveAccess): Promise<TeamLeaveList> {
  const { idToName, emailToName, userIdToEmail } = await loadPeopleNames(scope, access);
  const { rows, truncated } = await loadScopeRows(scope, filters, access);

  // Rows already carry employee_name; only look up people with no name anywhere, a few at a time (looking up every
  // employee in parallel made this list take seconds to appear).
  const unresolvedEmails = emailsNeedingNameLookup(rows, emailToName);
  const nameMap = { ...emailToName };
  await mapWithConcurrency(unresolvedEmails, NAME_LOOKUP_CONCURRENCY, async (email) => {
    try {
      const userRes = await hrmsService.getUser({ email });
      const payload = ((userRes as { data?: unknown }).data ?? userRes) as
        | Record<string, unknown>
        | null;
      if (!payload || typeof payload !== "object") return;
      const nested =
        (payload.user as Record<string, unknown> | undefined)?.name ??
        (payload.profile as Record<string, unknown> | undefined)?.name;
      const name = String(payload.name ?? nested ?? "").trim();
      if (name) nameMap[email] = name;
    } catch {
      /* ignore lookup misses */
    }
  });
  const enriched = rows.map((row) => {
    const email = String(
      row.email ??
        row.user_email ??
        row.userEmail ??
        row.emp_email ??
        row.empEmail ??
        row.employee_email ??
        row.employeeEmail ??
        row.requested_by ??
        row.requestedBy ??
        ""
    )
      .trim()
      .toLowerCase();
    const uid = String(row.user_id ?? row.userId ?? row.emp_id ?? row.empId ?? "").trim();
    const nameFromRow = String(
      row.name ??
        row.employee_name ??
        row.employeeName ??
        row.user_name ??
        row.userName ??
        row.emp_name ??
        row.empName ??
        row.requested_by_name ??
        row.requestedByName ??
        ""
    ).trim();
    const emailFromUid = uid ? userIdToEmail[uid] ?? "" : "";
    const employee_display =
      nameFromRow ||
      (email && nameMap[email]) ||
      (emailFromUid && nameMap[emailFromUid]) ||
      (uid && idToName[uid]) ||
      email ||
      emailFromUid ||
      (uid ? `User #${uid}` : "—");
    return { ...row, employee_display };
  });
  return { rows: enriched, truncated };
}
