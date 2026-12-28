"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { HOLIDAY_MONTH_NAMES } from "@/constants/holidayCalendarView";
import { useAuth } from "@/context/AuthContext";
import { hrmsService } from "@/services/hrms.service";
import { normalizeRoles } from "@/utils/roles";
import { eachIsoDay, isoOf, occurrencesByDay } from "@/utils/whosOutCalendar";

export type WhosOutScope = "team" | "org";

/** `?month=YYYY-MM` opens that month; anything else opens this one. */
function firstMonth(param: string | null): Date {
  const match = /^(\d{4})-(\d{2})$/.exec(param ?? "");
  const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, 1) : new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** The month on screen and who is out in it. HR and admins see everyone first; managers and DMs always see their team. */
export function useWhosOut() {
  const { user } = useAuth();
  const roles = useMemo(() => normalizeRoles(user?.roles ?? []), [user?.roles]);
  const canSeeOrg = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  const isApprover = canSeeOrg || roles.includes("ROLE_MANAGER") || roles.includes("ROLE_DM");
  const searchParams = useSearchParams();

  // UI state: the month and, for HR and admins, whose time off. Both start from the link.
  const [anchor, setAnchor] = useState(() => firstMonth(searchParams.get("month")));
  const [chosenScope, setScope] = useState<WhosOutScope>(searchParams.get("scope") === "team" ? "team" : "org");
  const scope: WhosOutScope = canSeeOrg ? chosenScope : "team";

  const from = isoOf(anchor);
  const to = isoOf(new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0));
  const query = useQuery({
    queryKey: ["whos-out", scope, from, to],
    queryFn: async () => (await hrmsService.getWhosOut({ from, to, scope })).data ?? null,
    enabled: isApprover,
    staleTime: 0,
    placeholderData: keepPreviousData,
  });

  const people = query.data?.people;
  const holidays = query.data?.holidays;
  const occByDay = useMemo(() => occurrencesByDay(people ?? [], from, to), [people, from, to]);
  const holidaysByDay = useMemo(() => new Map((holidays ?? []).map((holiday) => [holiday.date, holiday])), [holidays]);
  const busyDays = useMemo(() => eachIsoDay(from, to).filter((day) => holidaysByDay.has(day) || occByDay.has(day)), [from, to, holidaysByDay, occByDay]);
  // People who are out on at least one day of the month (a leave that is only a holiday doesn't count).
  const peopleCount = useMemo(() => new Set([...occByDay.values()].flat().map(({ person }) => person.email || person.name)).size, [occByDay]);

  return {
    isApprover, canSeeOrg, scope, setScope, from, to,
    todayIso: isoOf(new Date()),
    monthLabel: `${HOLIDAY_MONTH_NAMES[anchor.getMonth()]} ${anchor.getFullYear()}`,
    goMonth: (delta: number) => setAnchor((date) => new Date(date.getFullYear(), date.getMonth() + delta, 1)),
    goToday: () => setAnchor(firstMonth(null)),
    occByDay, holidaysByDay, busyDays, peopleCount,
    holidayCount: holidays?.length ?? 0,
    loading: query.isPending || query.isPlaceholderData,
    failed: query.isError,
    retry: () => void query.refetch(),
  };
}

export type WhosOut = ReturnType<typeof useWhosOut>;
