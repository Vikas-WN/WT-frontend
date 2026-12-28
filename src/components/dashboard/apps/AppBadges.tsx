import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { APP_ACCESS_COPY } from "@/constants/appKeyAccess";
import { APPS_COPY } from "@/constants/apps";
import type { AppKeyResponse } from "@/types/apiKey";
import { formatRoleLabel } from "@/utils/roles";

export function AppStatus({ app }: { app: AppKeyResponse }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <WtStatusBadge tone={app.is_active ? "success" : "neutral"}>{app.is_active ? APPS_COPY.active : APPS_COPY.revoked}</WtStatusBadge>
      {app.is_active && app.full_api_access ? <WtStatusBadge tone="warning">{APP_ACCESS_COPY.fullAccessBadge}</WtStatusBadge> : null}
    </span>
  );
}

/** Only the start of a key is ever known here. */
export function KeyPrefix({ app }: { app: AppKeyResponse }) {
  return <code className="font-mono text-xs text-wt-text">{app.key_prefix}…</code>;
}

export const appRolesText = (app: AppKeyResponse) => app.roles.map(formatRoleLabel).join(", ");
export const appCreator = (app: AppKeyResponse) => app.created_by?.name ?? app.created_by?.email ?? "—";
