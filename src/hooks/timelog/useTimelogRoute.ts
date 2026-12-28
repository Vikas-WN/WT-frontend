"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTeamTimelogAccess } from "@/hooks/timelog/useTeamTimelogAccess";

type TimelogRoute = "my" | "team" | "projects" | "leaving";

/** Which time log page this address shows to this person, and the redirects for addresses that are not theirs. */
export function useTimelogRoute(): TimelogRoute {
  const pathname = usePathname();
  const router = useRouter();
  const roles = useAuth().user?.roles ?? [];
  const { canViewTeamTimelogs } = useTeamTimelogAccess();
  const isTeam = pathname.endsWith("/dashboard/timelog/team");
  const isProjects = pathname.endsWith("/dashboard/timelog/projects");
  const hrOnly = roles.includes("ROLE_HR") && !roles.includes("ROLE_MANAGER") && !roles.includes("ROLE_ADMIN");

  const notAllowed = (isTeam || isProjects) && !canViewTeamTimelogs;
  const legacyTeam = isTeam && !hrOnly;

  // Side effect: navigation. /team is a legacy address for everyone but HR. Its query string is kept, because a
  // notification's link (?employee=&from=&to=) must survive the move.
  useEffect(() => {
    if (notAllowed) router.replace("/dashboard/timelog");
    else if (legacyTeam) router.replace(`/dashboard/timelog/projects${window.location.search}`);
  }, [notAllowed, legacyTeam, router]);

  if (notAllowed || legacyTeam) return "leaving";
  return isTeam ? "team" : isProjects ? "projects" : "my";
}
