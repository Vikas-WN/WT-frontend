// Mirrors backend ASSIGNABLE_API_KEY_ROLES (AUTHENTICATED_ROLES minus ROLE_ADMIN, plus the integration write permission).
// If the backend list changes, update this and vice versa.
/** Lets a key create staffing requests through the integrations API (see src/components/integrations-api). Not a login role. */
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
