"use client";

import { useSearchParams } from "next/navigation";

import { ANALYTICS_DEFAULT_WEEKS, ANALYTICS_PERIODS, type AnalyticsScope, type HomeView } from "@/constants/homeAnalytics";
import { useHomeRoles } from "@/hooks/dashboard/useHomeRoles";

/** Which part of Home is open, kept in the address so it can be bookmarked and survives a reload. */
export function useAnalyticsView() {
  const params = useSearchParams();
  const { isApprover, seesEveryone } = useHomeRoles();
  // HR and Admin see the whole company instead of a team. The API decides what anyone may read.
  const scopes: AnalyticsScope[] = seesEveryone ? ["me", "leave", "company"] : isApprover ? ["me", "leave", "team"] : ["me", "leave"];
  const wanted = params.get("scope") as AnalyticsScope;
  const weeks = params.get("weeks") ?? "";

  const set = (name: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    next.set(name, value);
    window.history.replaceState(null, "", `?${next.toString()}`);
  };

  const view: HomeView = params.get("view") === "analytics" ? "analytics" : "today";
  return {
    view,
    scopes,
    scope: scopes.includes(wanted) ? wanted : seesEveryone || isApprover ? scopes[scopes.length - 1] : "me",
    weeks: ANALYTICS_PERIODS.some(({ value }) => value === weeks) ? Number(weeks) : ANALYTICS_DEFAULT_WEEKS,
    setView: (value: string) => set("view", value),
    setScope: (value: string) => set("scope", value),
    setWeeks: (value: string) => set("weeks", value),
  };
}
