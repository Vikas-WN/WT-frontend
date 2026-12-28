"use client";

import { useEffect, useRef } from "react";
import type { LeaveAccess } from "@/hooks/leave/useLeaveAccess";
import type { LeaveTab } from "@/hooks/leave/useLeaveTabs";
import type { TeamLeave } from "@/hooks/leave/useTeamLeaveRequests";
import { resolveUserRequestId } from "@/utils/userRequest";

/**
 * Notifications open "My team", but a request from someone on a project is only listed under "Everyone". If the linked
 * request is not in the loaded list, the other list is tried once.
 */
export function useOtherScopeForLink(highlightId: string, team: TeamLeave, access: LeaveAccess, openTab: (tab: LeaveTab) => void) {
  const tried = useRef<{ id: string; scopes: Set<string> }>({ id: "", scopes: new Set() });
  const { scope, rows, loading } = team;
  // Side effect: changes the tab, after the list has loaded.
  useEffect(() => {
    if (!highlightId || !scope || loading) return;
    if (tried.current.id !== highlightId) tried.current = { id: highlightId, scopes: new Set() };
    tried.current.scopes.add(scope);
    if (rows.some((row) => resolveUserRequestId(row) === highlightId)) return;
    const other = scope === "team" ? "org" : "team";
    const mayOpen = other === "org" ? access.canViewOrgLeaveRequests : access.canViewTeamLeave;
    if (mayOpen && !tried.current.scopes.has(other)) openTab(other);
  }, [highlightId, scope, rows, loading, access.canViewOrgLeaveRequests, access.canViewTeamLeave, openTab]);
}
