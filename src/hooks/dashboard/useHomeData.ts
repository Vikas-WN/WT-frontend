"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";

import { mergeCelebrations } from "@/utils/home/celebrations";
import { HOME_CARD_COPY, HOME_QUERY_KEYS } from "@/constants/homeCards";
import { useCelebrationsQuery } from "@/hooks/celebrations/useCelebrations";
import { useHomeAttention } from "@/hooks/dashboard/useHomeAttention";
import { useHomeAttendance, useHomeDaysOff, useHomeHolidays, useHomeLearning, useHomeProjects, useHomeWhosOut } from "@/hooks/dashboard/useHomeCards";
import { useHomePendingApprovals } from "@/hooks/dashboard/useHomePendingApprovals";
import { useHomeRoles } from "@/hooks/dashboard/useHomeRoles";
import { useHomeComingUp } from "@/hooks/dashboard/useHomeComingUp";
import { useHomeWeek } from "@/hooks/dashboard/useHomeWeek";
import { useHomeUpdates, type HomeNewsItem } from "@/hooks/dashboard/useHomeUpdates";
import { notifyError } from "@/lib/notify";
import { handbookService } from "@/services/handbook.service";

const HANDBOOK_STALE_MS = 10 * 60_000;

/** Everything Home shows for this person, one query per card. */
export function useHomeData(today: Date) {
  const roles = useHomeRoles();
  const learning = useHomeLearning();
  const projects = useHomeProjects();
  const whosOut = useHomeWhosOut(roles.isApprover, roles.seesEveryone, today);
  const holidays = useHomeHolidays(today);
  const daysOff = useHomeDaysOff(today, holidays);
  const attendance = useHomeAttendance(roles.seesEveryone);
  const approvals = useHomePendingApprovals(roles.isApprover);
  const celebrations = useCelebrationsQuery();
  const updates = useHomeUpdates();
  const handbook = useQuery({ queryKey: HOME_QUERY_KEYS.handbook, queryFn: () => handbookService.current(), staleTime: HANDBOOK_STALE_MS });

  const updateItems = useMemo(() => updates.data ?? [], [updates.data]);
  const news = useMemo(() => updateItems.filter((item): item is HomeNewsItem => item.kind !== "form"), [updateItems]);
  const celebrationEntries = useMemo(() => mergeCelebrations(celebrations.data), [celebrations.data]);
  const comingUp = useHomeComingUp({ today, updates: updateItems, holidays: daysOff.items });
  const { week, timeSpent } = useHomeWeek(today);
  const attention = useHomeAttention({
    today,
    onProject: projects.projects.length > 0,
    isApprover: roles.isApprover,
    overdueTrainings: learning.data?.overdue_mandatory_count ?? 0,
    updates: updateItems,
  });

  // Side effect: one toast when a card fails, however many did. Each card also offers "Try again".
  const failed = approvals.status === "error" || [projects, whosOut, holidays, attendance, celebrations, week].some((query) => query.isError) || comingUp.roomsFailed;
  const notified = useRef(false);
  useEffect(() => {
    if (failed && !notified.current) notifyError(HOME_CARD_COPY.someFailed);
    notified.current = failed;
  }, [failed]);

  const loading = approvals.status === "loading" || learning.isPending || projects.isPending || updates.isPending;
  return { roles, learning, projects, whosOut, holidays, daysOff, attendance, approvals, celebrations, celebrationEntries, updates, news, handbook, week, timeSpent, comingUp, attention, loading };
}
export type HomeData = ReturnType<typeof useHomeData>;
