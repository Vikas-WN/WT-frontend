import type { AttritionReport, BenchPerson, BgvRow, ContractRow, DepartmentUtilizationRow, ExperienceRow, HeadcountRow, RoleBillingRow, SkillPerson } from "@/types/reports";
import { toRows } from "@/utils/apiRows";

type Raw = Record<string, unknown>;

/** The `data` of an API answer as an object; anything else becomes an empty one. */
export function reportData(response: unknown): Raw {
  const data = (response as { data?: unknown } | null)?.data;
  return data && typeof data === "object" ? (data as Raw) : {};
}

/** The rows of a paged report. */
export function reportRows(response: unknown): Raw[] {
  const data = (response as { data?: unknown } | null)?.data;
  return Array.isArray(data) ? (data as Raw[]) : toRows(reportData(response).data);
}

const text = (value: unknown, fallback = "") => String(value ?? "").trim() || fallback;
const optional = (value: unknown) => text(value) || null;
export const toNumber = (value: unknown): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};
const isTotal = (value: unknown) => text(value).toLowerCase() === "total";

export const readHeadcount = (row: Raw): HeadcountRow => ({
  department: text(row.department, "—"),
  department_type: text(row.department_type, "—"),
  designation: text(row.designation, "—"),
  total_headcount: toNumber(row.total_headcount),
});

export const readRoleBilling = (row: Raw): RoleBillingRow => ({
  role: text(row.role, "—"),
  department_type: text(row.department_type, "—"),
  total_count: toNumber(row.total_count),
  billed_count: toNumber(row.billed_count),
  billed_percent: toNumber(row.billed_percent),
  unbilled_count: toNumber(row.unbilled_count),
  unbilled_percent: toNumber(row.unbilled_percent),
});

export const readExperience = (row: Raw): ExperienceRow => ({
  emp_id: optional(row.emp_id),
  email: text(row.email),
  name: text(row.name, "—"),
  department: optional(row.department),
  role: optional(row.role),
  department_type: text(row.department_type, "—"),
  webknot_experience: text(row.webknot_experience, "—"),
  total_experience: text(row.total_experience, "—"),
});

/** Departments and the "Total" row the API adds, apart. */
export function readUtilization(rows: readonly Raw[]): { departments: DepartmentUtilizationRow[]; total: DepartmentUtilizationRow | null } {
  const all = rows.map((row) => ({
    department: text(row.department, "—"),
    head_count: toNumber(row.head_count),
    actual_billed: toNumber(row.actual_billed),
    utilization_percent: toNumber(row.utilization_percent),
    buffer: toNumber(row.buffer),
    investment: toNumber(row.investment),
    talent_pool: toNumber(row.talent_pool),
  }));
  return { departments: all.filter((row) => !isTotal(row.department)), total: all.find((row) => isTotal(row.department)) ?? null };
}

export function readContracts(rows: readonly Raw[]): { types: ContractRow[]; total: number } {
  const all = rows.map((row) => ({ employment_type: text(row.employment_type, "—"), count: toNumber(row.count), workforce_percent: toNumber(row.workforce_percent) }));
  const types = all.filter((row) => !isTotal(row.employment_type));
  return { types, total: all.find((row) => isTotal(row.employment_type))?.count ?? types.reduce((sum, row) => sum + row.count, 0) };
}

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : text(value) ? text(value).split(",") : []);
const skillName = (item: unknown) => (item && typeof item === "object" ? text((item as Raw).skill ?? (item as Raw).name) : text(item));

export const readSkillPerson = (row: Raw): SkillPerson => ({
  emp_id: optional(row.emp_id),
  email: text(row.email),
  name: text(row.name, "—"),
  department: optional(row.department),
  role: optional(row.role ?? row.designation),
  primary: list(row.primary_skills).map(skillName).filter(Boolean),
  secondary: list(row.secondary_skills)
    .map((item) => {
      const rating = item && typeof item === "object" ? Number((item as Raw).rating) : NaN;
      return { skill: skillName(item), rating: Number.isFinite(rating) ? rating : null };
    })
    .filter(({ skill }) => skill),
  certifications: list(row.certifications).map((item) => text(item)).filter(Boolean),
});

export const readBgv = (row: Raw): BgvRow => ({
  employee: text(row.employee ?? row.name, "—"),
  email: text(row.email),
  role: optional(row.role),
  consent: Boolean(row.consent),
  identity: optional(row.identity),
  employment: text(row.employment),
  overall_status: text(row.overall_status),
});

/** People on the bench, then those on an investment project (their row says so instead of a number of days). */
export const readBenchPerson = (row: Raw): BenchPerson => {
  const days = row.bench_days;
  return {
    emp_id: text(row.emp_id, "—"),
    email: text(row.email).toLowerCase(),
    name: text(row.name, "—"),
    department: text(row.department, "—"),
    days: typeof days === "number" ? days : null,
    investment: typeof days === "string",
  };
};

export function readAttrition(parts: { overall: unknown; reasons: unknown; roles: unknown; managers: unknown; skills: unknown; regretted: unknown; tenure: unknown }): AttritionReport {
  const overall = reportData(parts.overall);
  const reasons = reportData(parts.reasons);
  const regretted = reportData(parts.regretted);
  const tenure = reportData(parts.tenure);
  const rowsOf = (part: unknown) => toRows(reportData(part).rows);
  const exits = (row: Raw) => toNumber(row.exit_count);
  return {
    overall: { fy_april_start: text(overall.fy_april_start), fy_march_end: text(overall.fy_march_end), number_of_exits: toNumber(overall.number_of_exits), attrition_percent: toNumber(overall.attrition_percent) },
    reasons: { voluntary_count: toNumber(reasons.voluntary_count), involuntary_count: toNumber(reasons.involuntary_count), total_count: toNumber(reasons.total_count) },
    regretted: { total_regretted_exits: toNumber(regretted.total_regretted_exits), percent_of_total_attrition: toNumber(regretted.percent_of_total_attrition) },
    tenure: {
      buckets: toRows(tenure.buckets).map((row) => ({ tenure_bucket: text(row.tenure_bucket, "—"), range_days: text(row.range_days, "—"), number_of_employees: toNumber(row.number_of_employees) })),
      average_tenure_days: tenure.average_tenure_days == null ? null : toNumber(tenure.average_tenure_days),
      tenure_unknown_employees: toNumber(tenure.tenure_unknown_employees),
    },
    roles: rowsOf(parts.roles).map((row) => ({ role_or_designation: text(row.role_or_designation, "—"), exit_count: exits(row) })),
    managers: rowsOf(parts.managers).map((row) => ({ reporting_manager: text(row.reporting_manager, "—"), exit_count: exits(row) })),
    skills: rowsOf(parts.skills).map((row) => ({ critical_skill: text(row.critical_skill, "—"), exit_count: exits(row) })),
  };
}
