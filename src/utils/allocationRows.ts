type Row = Record<string, unknown>;

const text = (value: unknown) => String(value ?? "").trim();

/** The API and older imports write the same field in different ways. */
export function allocationRowEmail(row: Row): string {
  return text(row.employee_email ?? row.employeeEmail ?? row.user_email ?? row.userEmail ?? row.email).toLowerCase();
}

function rowUserId(row: Row): string {
  return text(row.user_id ?? row.userId ?? row.userID);
}

function rowProjectCode(row: Row): string {
  const direct = text(row.project_code ?? row.projectCode ?? row.project_id ?? row.projectId ?? row.proj_code ?? row.projCode);
  if (direct) return direct;
  const key = Object.keys(row).find((name) => ["project_code", "project_id", "projectcode", "projectid"].includes(name.toLowerCase().replace(/-/g, "_")) && text(row[name]));
  return key ? text(row[key]) : "";
}

function rowProjectTitle(row: Row): string {
  return text(row.project_name ?? row.projectName ?? row.project_title ?? row.projectTitle);
}

/** Names of people and projects, to fill in what an allocation row leaves out. */
export interface AllocationNames {
  byUserId: Record<string, string>;
  byEmail: Record<string, string>;
  projectByCode: Record<string, string>;
}

export function buildAllocationNames(users: readonly Row[], projects: readonly Row[]): AllocationNames {
  const names: AllocationNames = { byUserId: {}, byEmail: {}, projectByCode: {} };
  for (const user of users) {
    const name = text(user.name);
    if (!name) continue;
    for (const key of ["id", "user_id", "userId", "userID", "emp_id"]) if (text(user[key])) names.byUserId[String(user[key])] = name;
    const email = text(user.email).toLowerCase();
    if (email) names.byEmail[email] = name;
  }
  for (const project of projects) {
    const code = text(project.project_code ?? project.projectCode);
    if (code) names.projectByCode[code] = text(project.project_name ?? project.projectName) || code;
  }
  return names;
}

/** Addresses in the rows that no known person has. */
export function unresolvedEmails(rows: readonly Row[], names: AllocationNames): string[] {
  const missing = rows.flatMap((row) => {
    const email = allocationRowEmail(row);
    return !email || names.byUserId[rowUserId(row)] || names.byEmail[email] ? [] : [email];
  });
  return [...new Set(missing)];
}

export function nameAllocationRows(rows: readonly Row[], names: AllocationNames): Row[] {
  return rows.map((row) => {
    const id = rowUserId(row);
    const email = allocationRowEmail(row);
    const own = text(row.employee_name ?? row.employeeName ?? row.user_name ?? row.userName);
    const code = rowProjectCode(row);
    const title = rowProjectTitle(row);
    return {
      ...row,
      employee_name: names.byUserId[id] || names.byEmail[email] || own || email || (id ? `Employee #${id}` : "Employee (unresolved)"),
      allocated_project: code ? names.projectByCode[code] ?? (title || code) : title || "Project (no code on record)",
    };
  });
}

/** Forecast rows use the shape of the allocation list. */
export function nameForecastRows(rows: readonly Row[], names: AllocationNames): Row[] {
  return rows.map((row) => {
    const email = allocationRowEmail(row);
    const code = rowProjectCode(row);
    return {
      ...row,
      project_code: code || "—",
      project_name: rowProjectTitle(row) || names.projectByCode[code] || "—",
      employee_name: text(row.employee_name ?? row.employeeName ?? row.user_name ?? row.userName) || names.byEmail[email] || "—",
      employee_email: email || "—",
      role: text(row.role ?? row.project_role ?? row.projectRole ?? row.designation) || "—",
      billing_status: text(row.billing_status ?? row.billingStatus) || "—",
      end_date: text(row.end_date ?? row.endDate) || "—",
    };
  });
}
