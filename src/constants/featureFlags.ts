/**
 * Environment gating for UI that is not ready for production yet.
 *
 * NODE_ENV is "production" on develop/UAT builds too, so it cannot identify the real prod
 * deployment. Set NEXT_PUBLIC_APP_ENV=production on the production deployment only.
 * (NEXT_PUBLIC_* is inlined at build time, so it must be set when the prod build runs.)
 */
export const IS_PROD_ENV = process.env.NEXT_PUBLIC_APP_ENV === "production";

/** Pulse (sidebar entry and handbook chapters) is shown everywhere, prod included. Kept as a flag so it can be hidden again in one place. */
export const SHOW_PULSE_NAV = true;

/** Header search box and the Cmd/Ctrl+K command palette are hidden in prod. */
export const SHOW_APP_SEARCH = !IS_PROD_ENV;
