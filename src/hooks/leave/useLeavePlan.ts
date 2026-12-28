"use client";

import { useMemo } from "react";

import { useLeaveImpact } from "@/hooks/leave/useLeaveImpact";
import { useNonOptionalHolidayDates } from "@/hooks/leave/useNonOptionalHolidayDates";
import type { LeaveRequestFormState } from "@/types/leaveRequestForm";
import { normalizeUserRequestType } from "@/utils/actionToast";
import { parseApiDate } from "@/utils/apiDate";
import { buildDayStrip } from "@/utils/requests/dayStrip";

const dayAndMonth = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

/** The part of the leave form that decides which days are taken. */
export type LeaveDraft = Pick<
  LeaveRequestFormState,
  "request_from_date" | "request_to_date" | "request_type" | "is_half_day" | "half_day_first" | "half_day_last"
>;

/** What the server says these dates would do to the balance. Asks once, however many parts of the page show it. */
export function useLeaveDraftImpact(draft: LeaveDraft | undefined, enabled: boolean) {
  const type = normalizeUserRequestType(draft?.request_type);
  const usesBalance = type === "LEAVE" || type === "OPTIONAL";
  return useLeaveImpact({
    fromDate: draft?.request_from_date ?? "",
    toDate: (draft?.is_half_day ? draft.request_from_date : draft?.request_to_date) ?? "",
    isHalfDay: Boolean(draft?.is_half_day),
    halfDayFirst: usesBalance && Boolean(draft?.half_day_first),
    halfDayLast: usesBalance && Boolean(draft?.half_day_last),
    enabled: enabled && usesBalance,
  });
}

/** The days on the form, for the row under the dates and the summary beside the form. The server's count wins where there is one. */
export function useLeavePlan(draft: LeaveDraft, editing: boolean) {
  const holidays = useNonOptionalHolidayDates();
  const { data: impact } = useLeaveDraftImpact(draft, !editing);
  const strip = useMemo(() => {
    const from = parseApiDate(draft.request_from_date);
    return buildDayStrip(from, draft.is_half_day ? from : parseApiDate(draft.request_to_date), {
      holidays,
      everyDay: normalizeUserRequestType(draft.request_type) === "COMP_OFF",
      halfFirst: draft.is_half_day || draft.half_day_first,
      halfLast: draft.half_day_last,
    });
  }, [draft, holidays]);
  const from = parseApiDate(draft.request_from_date);
  const to = parseApiDate(draft.request_to_date);
  const single = draft.is_half_day || draft.request_from_date === draft.request_to_date;
  const dates = !strip || !from || !to ? "" : single ? dayAndMonth(from) : `${dayAndMonth(from)} – ${dayAndMonth(to)}`;
  return { strip, dates, days: impact?.leave_days ?? strip?.total ?? 0, impact: impact ?? null };
}
