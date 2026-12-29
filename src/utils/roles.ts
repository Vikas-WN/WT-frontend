import { toTitleCase } from "@/utils/titleCase";

/** User-facing labels for canonical session roles (matches Masters role assignment). */
const SESSION_ROLE_LABELS: Record<string, string> = {
  ROLE_EMPLOYEE: "Employee",
  ROLE_HR: "HR",
  ROLE_MANAGER: "Manager",
  ROLE_ADMIN: "Admin",
  ROLE_FINANCE: "Finance",
  ROLE_AM: "Account Manager",
  ROLE_DM: "Delivery Manager",
  ROLE_OFFICE_ADMIN: "Office Admin",
  ROLE_EXTERNAL: "Client",
};

/** Canonical ROLE_* names for auth/session (matches backend resolve_session_roles). */
export function normalizeRoleName(role: string): string {
  const token = role.trim().toUpperCase();
  if (!token) return token;
  return token.startsWith("ROLE_") ? token : `ROLE_${token}`;
}

export function normalizeRoles(roles: string[]): string[] {
  const out = new Set<string>();
  for (const role of roles) {
    const normalized = normalizeRoleName(role);
    if (normalized) out.add(normalized);
  }
  return Array.from(out).sort();
}

/** True when a value is a backend session role token (e.g. ROLE_EMPLOYEE), not a job designation. */
export function isSessionRoleValue(value: string): boolean {
  const token = value.trim().toUpperCase();
  if (!token) return false;
  if (SESSION_ROLE_LABELS[token]) return true;
  return Boolean(SESSION_ROLE_LABELS[normalizeRoleName(token)]);
}

/** Format a session role for display; leaves job designations unchanged. */
export function formatRoleLabel(value: string): string {
  const token = value.trim();
  if (!token) return "—";
  const upper = token.toUpperCase();
  const normalized = normalizeRoleName(upper);
  const mapped = SESSION_ROLE_LABELS[normalized] ?? SESSION_ROLE_LABELS[upper];
  if (mapped) return mapped;
  if (/^ROLE_[A-Z0-9_]+$/.test(upper)) {
    return toTitleCase(upper.slice(5).replace(/_/g, " "));
  }
  return token;
}

export function formatRoleDisplayValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  const text = String(value).trim();
  if (!text || text === "—") return "—";
  if (isSessionRoleValue(text)) return formatRoleLabel(text);
  return text;
}

/** Portal roles HR can set for an employee (user_roles, GLOBAL scope). */
export const PORTAL_ROLE_SELECT_OPTIONS = [
  { value: "ROLE_EMPLOYEE", label: "Employee" },
  { value: "ROLE_HR", label: "HR" },
  { value: "ROLE_ADMIN", label: "Admin" },
  { value: "ROLE_FINANCE", label: "Finance" },
  { value: "ROLE_AM", label: "Account Manager" },
  { value: "ROLE_DM", label: "Delivery Manager" },
  { value: "ROLE_MANAGER", label: "Manager" },
  { value: "ROLE_OFFICE_ADMIN", label: "Office Admin" },
] as const;

const PORTAL_ROLE_PRIORITY = [
  "ROLE_ADMIN",
  "ROLE_HR",
  "ROLE_FINANCE",
  // Only ever granted deliberately as a portal role, whereas AM / DM / Manager also arrive
  // from project allocations — so it must outrank them or HR's change never shows.
  "ROLE_OFFICE_ADMIN",
  "ROLE_DM",
  "ROLE_AM",
  "ROLE_MANAGER",
] as const;

export function normalizePortalRoles(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return normalizeRoles(value.map((role) => String(role).trim()).filter(Boolean));
}

/** Same roles as GET /api/v1/assets/* admin routes and the Asset Tracking nav item. */
export const ASSET_ADMIN_ROLES = ["ROLE_OFFICE_ADMIN", "ROLE_HR", "ROLE_ADMIN"] as const;

export function canManageAssets(roles: string[] | null | undefined): boolean {
  const set = new Set(normalizeRoles(roles ?? []));
  return ASSET_ADMIN_ROLES.some((role) => set.has(role));
}

export function pickPrimaryPortalRole(roles: string[]): string {
  const normalized = normalizeRoles(roles);
  for (const role of PORTAL_ROLE_PRIORITY) {
    if (normalized.includes(role)) return role;
  }
  return "ROLE_EMPLOYEE";
}

export function formatPrimaryPortalRoleLabel(roles: unknown): string {
  return formatRoleLabel(pickPrimaryPortalRole(normalizePortalRoles(roles)));
}

export function pickPortalRoles(profile: Record<string, unknown>): string[] {
  return normalizePortalRoles(profile.portal_roles ?? profile.portalRoles);
}

export function formatPortalRolesDisplay(roles: string[]): string {
  const elevated = normalizePortalRoles(roles).filter((role) => role !== "ROLE_EMPLOYEE");
  if (!elevated.length) return "Employee";
  return elevated.map((role) => formatRoleLabel(role)).join(", ");
}

/** Portal role options an actor may assign — Admin is hidden unless the actor already holds ROLE_ADMIN. */
export function portalRoleOptionsForActor(
  actorRoles: string[]
): (typeof PORTAL_ROLE_SELECT_OPTIONS)[number][] {
  const isAdmin = normalizeRoles(actorRoles).includes("ROLE_ADMIN");
  return isAdmin
    ? [...PORTAL_ROLE_SELECT_OPTIONS]
    : PORTAL_ROLE_SELECT_OPTIONS.filter((option) => option.value !== "ROLE_ADMIN");
}

/** @deprecated Use PORTAL_ROLE_SELECT_OPTIONS */
export const PORTAL_ROLE_ASSIGN_OPTIONS = PORTAL_ROLE_SELECT_OPTIONS.filter(
  (option) => option.value !== "ROLE_EMPLOYEE"
);

export function hasHrRole(roles: string[]): boolean {
  const normalized = normalizeRoles(roles);
  return normalized.includes("ROLE_HR") || normalized.includes("ROLE_ADMIN");
}

export function hasAccountManagerRole(roles: string[]): boolean {
  return normalizeRoles(roles).includes("ROLE_AM");
}

export function hasManagerRole(roles: string[]): boolean {
  for (const role of roles) {
    const normalized = normalizeRoleName(role);
    if (normalized === "ROLE_MANAGER") return true;
  }
  return false;
}

export function hasDmRole(roles: string[]): boolean {
  return normalizeRoles(roles).includes("ROLE_DM");
}

/** Delivery manager — first-line approver for manager leave/WFH (not project PM). */
export function isDeliveryManagerUser(roles: string[]): boolean {
  return hasDmRole(roles) && !hasHrRole(roles);
}

/** DM-only users should not see allocation %, type, status, or dates on team views. */
export function shouldHideAllocationOperationalDetails(roles: string[]): boolean {
  const normalized = normalizeRoles(roles);
  const isDm = normalized.includes("ROLE_DM");
  const isPm = normalized.includes("ROLE_MANAGER");
  return isDm && !isPm && !hasHrRole(roles);
}

/** Account manager portal user (not HR/admin). */
export function isAccountManagerPortalUser(roles: string[]): boolean {
  return hasAccountManagerRole(roles) && !hasHrRole(roles);
}

export function canViewEmployeeDirectory(roles: string[]): boolean {
  return hasHrRole(roles);
}

/** Account manager — Resumes sidebar tab. */
export function canViewEmployeeResumes(roles: string[]): boolean {
  return hasAccountManagerRole(roles);
}

/** HR directory + AM — GET /api/v1/employee-resume for share links. */
export function canFetchEmployeeResumeApi(roles: string[]): boolean {
  return hasHrRole(roles) || hasAccountManagerRole(roles);
}

export function canEditEmployeeDirectory(roles: string[]): boolean {
  return hasHrRole(roles);
}

/** DELETE /employee-profile/{empId} — soft-delete (ROLE_ADMIN only). */
export function canDeleteEmployee(roles: string[]): boolean {
  return normalizeRoles(roles).includes("ROLE_ADMIN");
}

/** PUT /employee-profile/{empId} — full profile (ROLE_HR). */
export function canEditEmployeeProfile(roles: string[]): boolean {
  return roles.includes("ROLE_HR");
}

/** PUT /employee-profile/{empId} — status field only (ROLE_ADMIN without HR). Backend accepts status-only payloads. */
export function canEditEmployeeProfileStatusOnly(roles: string[]): boolean {
  return roles.includes("ROLE_ADMIN") && !roles.includes("ROLE_HR");
}

export function canOpenEmployeeProfileEditor(roles: string[]): boolean {
  return canEditEmployeeProfile(roles) || canEditEmployeeProfileStatusOnly(roles);
}

/** Leave and comp-off from AM employees are reviewed by HR. */
export function isAccountManagerEmployeeUser(roles: string[]): boolean {
  return hasAccountManagerRole(roles) && roles.includes("ROLE_EMPLOYEE");
}

/**
 * Tech / non-tech classification for the "skills are required" rule. This MUST
 * stay identical to the backend's `is_non_tech_profile`
 * (webtrak1.0/app/domain/work_profile.py) — when the two drifted, the browser
 * and the server disagreed about who needs skills (e.g. a "Non-Tech" department
 * matched `tech\b` here, so non-tech employees were blocked from saving).
 */
const TECH_ROLE_PATTERN =
  /(engineer|developer|development|devops|devsecops|sre\b|qa\b|quality assurance|tester|testing|technical|technolog|tech\b|software|ui\/ux|android|ios|backend|frontend|fullstack|full stack|data engineer|data scien|ml engineer|architect|sde\b|programmer|cloud|platform engineer|automation|\bai\b|\bml\b|artificial intelligence|machine learning|analyst)/i;

/** An explicit "Non-Tech" signal wins over the keyword scan (else "non-tech" matches `tech\b`). */
const EXPLICIT_NON_TECH_PATTERN = /(non[\s\-_/]*tech|business[\s\-_/]*development)/i;

/** True when none of the given profile signals (department, designation, role, etc.) look technical. */
export function isNonTechProfile(...signals: Array<unknown>): boolean {
  const blob = signals
    .map((v) => String(v ?? "").trim().toLowerCase())
    .filter(Boolean)
    .join(" ");
  if (!blob) return false; // unknown → assume tech so skills stay required
  if (EXPLICIT_NON_TECH_PATTERN.test(blob)) return true;
  return !TECH_ROLE_PATTERN.test(blob);
}
