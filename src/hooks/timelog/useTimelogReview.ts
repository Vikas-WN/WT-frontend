"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TIMELOG_REVIEW_COPY as COPY, TIMELOG_REVIEW_INVALIDATE } from "@/constants/timelogReview";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { hrmsService } from "@/services/hrms.service";
import { useTimelogDecider } from "@/hooks/timelog/useTimelogDecider";
import type { TimelogDecision } from "@/types/timelogReview";
import { inputValueToApiDate } from "@/utils/apiDate";
import { reviewWeek } from "@/utils/timelog/teamCalendar";
import { toIsoDateKey } from "@/utils/timelog/weekDates";

export type ReviewScope = "day" | "week";

const sumHours = (rows: readonly DayTimelogEntry[]) => Number(rows.reduce((sum, e) => sum + e.hours, 0).toFixed(2));
const mondayOf = (isoDay: string) => reviewWeek(new Date(isoDay + "T12:00:00"))[0];

/**
 * Pick a day or a Monday–Sunday week of one person's submitted entries and decide it.
 * Each decision is one request (PUT /timelog/status/day or /week), all-or-nothing for the entries this reviewer may decide.
 */
/** The days the caller loaded entries for (yyyy-mm-dd, inclusive). A week decision covers Monday–Sunday on the server,
 * so only weeks entirely inside this range are offered: otherwise it would also decide entries nobody was shown. */
export type ReviewRange = { start: string; end: string };

const sundayOf = (monday: string) => reviewWeek(new Date(monday + "T12:00:00"))[6];

export function useTimelogReview(entries: readonly DayTimelogEntry[], range: ReviewRange, projectCode?: string) {
  const client = useQueryClient();
  // UI state: which day/week is picked, which action awaits its second click, and the last outcome.
  const [day, setDay] = useState("");
  const [week, setWeek] = useState("");
  // `target` pins the day or Monday that was on screen at the first click, so the second click decides exactly that.
  const [armed, setArmed] = useState<{ scope: ReviewScope; target: string } | null>(null);
  const [message, setMessage] = useState("");

  const canDecide = useTimelogDecider();
  const pending = useMemo(() => entries.filter(canDecide), [entries, canDecide]);
  const days = useMemo(() => [...new Set(pending.map((e) => toIsoDateKey(e.log_date)))].sort(), [pending]);
  const weeks = useMemo(
    () => [...new Set(days.map(mondayOf))].filter((monday) => monday >= range.start && sundayOf(monday) <= range.end),
    [days, range.start, range.end],
  );
  const selectedDay = days.includes(day) ? day : days[0] ?? "";
  const selectedWeek = weeks.includes(week) ? week : weeks[0] ?? "";
  const dayRows = pending.filter((e) => toIsoDateKey(e.log_date) === selectedDay);
  const weekRows = pending.filter((e) => mondayOf(toIsoDateKey(e.log_date)) === selectedWeek);

  const refresh = () => client.invalidateQueries({ predicate: ({ queryKey }) => TIMELOG_REVIEW_INVALIDATE.test(String(queryKey[0])) });

  // Day and week each go to the server as ONE request, so a page reload or a slow reply can no longer leave
  // half a day approved (the old per-entry loop stopped wherever it was interrupted).
  const decide = useMutation({
    mutationFn: async ({ scope, target, status, remark }: { scope: ReviewScope; target: string; status: TimelogDecision; remark?: string }) => {
      const rows = scope === "day" ? dayRows : weekRows;
      const common = {
        employee_email: rows[0]?.employee_email ?? "",
        status,
        ...(projectCode ? { project_code: projectCode } : {}),
        ...(remark ? { manager_comment: remark } : {}),
      };
      const res = scope === "day"
        ? await hrmsService.decideTimelogDay({ ...common, log_date: inputValueToApiDate(target) })
        : await hrmsService.decideTimelogWeek({ ...common, week_start: inputValueToApiDate(target) });
      return { status, result: res.data };
    },
    onSuccess: ({ status, result }) => {
      if (!result) return setMessage(COPY.failed);
      const text = status === "APPROVED" ? COPY.approved : COPY.rejected;
      setMessage(text(result.hours, result.updated_count) + (result.skipped_count ? COPY.skipped(result.skipped_count) : ""));
    },
    onError: () => setMessage(COPY.failed),
    onSettled: refresh,
  });

  /** First click asks to confirm; the second click approves. */
  const targetOf = (scope: ReviewScope) => (scope === "day" ? selectedDay : selectedWeek);
  // If the armed day/week is no longer what's selected (e.g. it was fully decided meanwhile), the arm is void.
  const confirming = armed && armed.target === targetOf(armed.scope) ? armed.scope : null;
  const approve = (scope: ReviewScope) => {
    if (confirming !== scope) {
      setMessage("");
      setArmed({ scope, target: targetOf(scope) });
      return;
    }
    setArmed(null);
    decide.mutate({ scope, target: armed!.target, status: "APPROVED" });
  };

  return {
    hasPending: pending.length > 0,
    days, weeks, selectedDay, selectedWeek, setDay, setWeek,
    day: { count: dayRows.length, hours: sumHours(dayRows) },
    week: { count: weekRows.length, hours: sumHours(weekRows) },
    confirming, cancel: () => setArmed(null),
    approve,
    reject: (scope: ReviewScope, remark: string) => decide.mutate({ scope, target: targetOf(scope), status: "REJECTED", remark }),
    busy: decide.isPending,
    message,
  };
}
