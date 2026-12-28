"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { HR_TIME_PEOPLE_QUERY_KEY } from "@/constants/teamTimeCalendar";
import { useHrMonthlyTimelogSummary, type HrTimelogEmployee } from "@/hooks/timelog/useHrMonthlyTimelogSummary";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import { currentMonthRef, type MonthRef } from "@/utils/timelog/monthWeeks";

function peopleFromOnboardList(response: unknown): HrTimelogEmployee[] {
  const people: HrTimelogEmployee[] = [];
  for (const row of toPagedRows((response as { data?: unknown }).data ?? response)) {
    const email = String(row.email ?? "").trim().toLowerCase();
    if (email) people.push({ email, label: String(row.name ?? email).trim() || email });
  }
  return people.sort((a, b) => a.label.localeCompare(b.label));
}

const NO_PEOPLE: HrTimelogEmployee[] = [];

/** Everyone's approved hours per week of one month, for HR's summary on Team time. */
export function useHrTimeSummary(enabled: boolean) {
  // UI state: the month on screen, and the person and week opened from it.
  const [month, setMonth] = useState<MonthRef>(() => currentMonthRef());
  const [detail, setDetail] = useState<{ email: string; label: string; weekStart: string } | null>(null);

  const { data: people = NO_PEOPLE } = useQuery({
    queryKey: HR_TIME_PEOPLE_QUERY_KEY,
    enabled,
    queryFn: async () => peopleFromOnboardList(await hrmsService.getOnboardList({ page: "0", size: "500" })),
  });

  const summary = useHrMonthlyTimelogSummary(people, month, enabled);
  const rows = useMemo(
    () => summary.rows.filter((row) => Object.values(row.hoursByWeek).some((hours) => Number(hours) > 0)),
    [summary.rows]
  );
  return { ...summary, rows, month, setMonth, detail, setDetail };
}
