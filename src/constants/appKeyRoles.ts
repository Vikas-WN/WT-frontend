// Mirrors backend ASSIGNABLE_API_KEY_ROLES (AUTHENTICATED_ROLES minus ROLE_ADMIN, plus the integration write permission).
// If the backend list changes, update this and vice versa.
/** Lets a key create staffing requests through the integrations API (see src/constants/developerPortal/endpoints.ts). Not a login role. */
export const STAFFING_WRITE_ROLE = "ROLE_INTEGRATION_STAFFING_WRITE";

export const ASSIGNABLE_APP_ROLES: readonly string[] = [
  "ROLE_EMPLOYEE",
  "ROLE_HR",
  "ROLE_MANAGER",
  "ROLE_FINANCE",
  "ROLE_AM",
  "ROLE_DM",
  STAFFING_WRITE_ROLE,
] as const;

/** The only roles that do anything on /api/v1/integrations: HR to read, plus the staffing write permission. */
export const INTEGRATION_APP_ROLES: readonly string[] = ["ROLE_HR", STAFFING_WRITE_ROLE];

/** Other roles matter only to a key with full API access; one it already holds stays visible so it can be removed. */
export function selectableAppRoles(app: { full_api_access: boolean; roles: string[] }): string[] {
  return ASSIGNABLE_APP_ROLES.filter(
    (role) => app.full_api_access || INTEGRATION_APP_ROLES.includes(role) || app.roles.includes(role)
  );
}
