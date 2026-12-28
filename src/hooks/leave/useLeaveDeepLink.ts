"use client";

import { usePathname, useSearchParams } from "next/navigation";

/** What a notification or an old bookmark asks this page to open. */
export function useLeaveDeepLink() {
  const pathname = usePathname();
  const params = useSearchParams();
  const read = (name: string) => String(params.get(name) ?? "").trim();
  const link = {
    isTeamRoute: pathname.includes("/dashboard/leave/team"),
    tab: read("tab").toLowerCase(),
    requestId: read("requestId"),
    from: read("from"),
    to: read("to"),
    requestType: read("requestType").toUpperCase(),
  };
  const asksForRequest = Boolean(link.requestId || link.from || link.to || link.requestType);
  return {
    ...link,
    /** Changes with every new link; empty when the address asks for nothing in particular. */
    key: asksForRequest ? [link.requestId, link.from, link.to, link.requestType, link.tab, pathname].join("|") : "",
    /** The link points at one request, by number or by its dates. */
    hasTarget: Boolean(link.requestId || (link.from && link.to)),
  };
}

export type LeaveDeepLink = ReturnType<typeof useLeaveDeepLink>;
