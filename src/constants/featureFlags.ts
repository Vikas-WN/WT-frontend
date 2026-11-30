/**
 * Environment gating for UI that is not ready for production yet.
 *
 * NODE_ENV is "production" on develop/UAT builds too, so it cannot identify the real prod
 * deployment. Set NEXT_PUBLIC_APP_ENV=production on the production deployment only.
 * (NEXT_PUBLIC_* is inlined at build time, so it must be set when the prod build runs.)
 */
export const IS_PROD_ENV = process.env.NEXT_PUBLIC_APP_ENV === "production";

/** Pulse sidebar entry is hidden in prod. The /dashboard/pulse route itself is unchanged. */
export const SHOW_PULSE_NAV = !IS_PROD_ENV;

/** Header search box and the Cmd/Ctrl+K command palette are hidden in prod. */
export const SHOW_APP_SEARCH = !IS_PROD_ENV;
