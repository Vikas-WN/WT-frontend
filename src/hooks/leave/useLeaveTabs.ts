"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { LeaveAccess } from "@/hooks/leave/useLeaveAccess";
import type { LeaveDeepLink } from "@/hooks/leave/useLeaveDeepLink";

export type LeaveTab = "my" | "comp-off" | "team" | "org" | "balances";

/** The tab an address names, or null when it names none. Comp-off is personal only; Balances is on the team page only. */
function tabFromLink(tab: string, isTeamRoute: boolean): LeaveTab | null {
  switch (tab) {
    case "my":
    case "team":
    case "org":
      return tab;
    case "comp-off":
      return isTeamRoute ? "team" : "comp-off";
    case "balances":
      return isTeamRoute ? "balances" : "my";
    // Work from home has its own page now; on the team page those requests are in the same list.
    case "wfh":
      return isTeamRoute ? "team" : null;
    default:
      return null;
  }
}

/** Which part of the leave pages is open: from the address, the person's choice, and what they may see. */
export function useLeaveTabs(link: LeaveDeepLink, access: LeaveAccess) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isTeamRoute } = link;
  const fallback: LeaveTab = isTeamRoute ? "team" : "my";
  const linked = tabFromLink(link.tab, isTeamRoute);
  // UI state: the open tab.
  const [chosen, setTab] = useState<LeaveTab>(linked ?? fallback);

  // Old links to the work from home tab move to its own page.
  const movedToWfh = link.tab === "wfh" && !isTeamRoute;
  // Side effect: navigation.
  useEffect(() => {
    if (!movedToWfh) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "view");
    router.replace(`${DASHBOARD_ROUTES.wfh}?${params.toString()}`);
  }, [movedToWfh, searchParams, router]);

  // The address changed: open the tab it names, or keep the current one if this page has it.
  const address = `${isTeamRoute}|${link.tab}|${link.key}`;
  const [appliedAddress, setAppliedAddress] = useState(address);
  if (address !== appliedAddress) {
    setAppliedAddress(address);
    const onThisPage = isTeamRoute ? ["team", "org", "balances"] : ["my", "comp-off"];
    setTab(linked ?? (link.key || !onThisPage.includes(chosen) ? fallback : chosen));
  }

  // A tab this person may not open falls back to the one they may.
  let tab = chosen;
  if ((tab === "balances" && !access.hasHrAccess) || (tab === "org" && !access.canViewOrgLeaveRequests)) tab = "team";
  if (tab === "team" && !access.canViewTeamLeave) tab = "my";

  return { tab, setTab, movedToWfh };
}
