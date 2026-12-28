/** Rows of the HR reports, as the API sends them (app/schemas/reporting.py, attrition.py and bgv.py in the backend). */

export interface HeadcountRow {
  department: string;
  department_type: string;
  designation: string;
  total_headcount: number;
}

export interface RoleBillingRow {
  role: string;
  department_type: string;
  total_count: number;
  billed_count: number;
  billed_percent: number;
  unbilled_count: number;
  unbilled_percent: number;
}

export interface ExperienceRow {
  emp_id: string | null;
  email: string;
  name: string;
  department: string | null;
  role: string | null;
  department_type: string;
  /** "2Y 3M" */
  webknot_experience: string;
  total_experience: string;
}

/** Shares are in people: 1.5 is one and a half people's time. */
export interface DepartmentUtilizationRow {
  department: string;
  head_count: number;
  actual_billed: number;
  utilization_percent: number;
  buffer: number;
  investment: number;
  talent_pool: number;
}

export interface BenchPerson {
  emp_id: string;
  email: string;
  name: string;
  department: string;
  /** Null when no start is recorded, or for someone on an investment project. */
  days: number | null;
  investment: boolean;
}

export interface SkillPerson {
  emp_id: string | null;
  email: string;
  name: string;
  department: string | null;
  role: string | null;
  primary: string[];
  secondary: Array<{ skill: string; rating: number | null }>;
  certifications: string[];
}

export interface ContractRow {
  employment_type: string;
  count: number;
  workforce_percent: number;
}

export interface BgvRow {
  employee: string;
  email: string;
  role: string | null;
  consent: boolean;
  identity: string | null;
  employment: string;
  overall_status: string;
}

export interface BgvFilters {
  search: string;
  overall: string;
  employment: string;
  reference: string;
}

export interface AttritionReport {
  overall: { fy_april_start: string; fy_march_end: string; number_of_exits: number; attrition_percent: number };
  reasons: { voluntary_count: number; involuntary_count: number; total_count: number };
  regretted: { total_regretted_exits: number; percent_of_total_attrition: number };
  tenure: { buckets: Array<{ tenure_bucket: string; range_days: string; number_of_employees: number }>; average_tenure_days: number | null; tenure_unknown_employees: number };
  roles: Array<{ role_or_designation: string; exit_count: number }>;
  managers: Array<{ reporting_manager: string; exit_count: number }>;
  skills: Array<{ critical_skill: string; exit_count: number }>;
}
