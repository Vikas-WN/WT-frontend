"use client";

import { useCallback, useState } from "react";
import { useCompanyHolidays } from "@/hooks/timelog/useCompanyHolidays";
import { LEAVE_DAY_LABEL } from "@/utils/timelog/leaveDays";
import { toIsoDateKey } from "@/utils/timelog/weekDates";
import { nonWorkingDay, type NonWorkingDay } from "@/utils/timelog/nonWorkingDay";

type PendingCheck = { reason: NonWorkingDay; date: string; proceed: () => void };

/**
 * Before the Add entry form opens on a holiday, a full day of leave or a weekend — or when the date inside the open
 * form is changed to such a day — ask the person to confirm. On a working day it goes ahead straight away.
 * Dates are yyyy-mm-dd (dd/mm/yyyy is accepted and normalised).
 */
export function useAddTimelogGuard(
  selectedDate: string | null,
  leaveByDate: Record<string, string>,
  openAddForm: () => void,
  changeEntryDate: (date: string) => void,
) {
  // Optional holidays only count when taken, and then they are approved leave.
  const holidays = useCompanyHolidays().mandatory;
  // UI state: the check waiting for the person's answer, while the confirm dialog is open.
  const [pending, setPending] = useState<PendingCheck | null>(null);

  const check = useCallback((rawDate: string | null, proceed: () => void) => {
    const date = rawDate ? toIsoDateKey(rawDate) : "";
    const reason = date
      ? nonWorkingDay(date, { onFullDayLeave: leaveByDate[date] === LEAVE_DAY_LABEL, holidayName: holidays[date] })
      : null;
    if (reason) setPending({ reason, date, proceed });
    else proceed();
  }, [leaveByDate, holidays]);

  return {
    requestAdd: () => check(selectedDate, openAddForm),
    /** For the date picker inside the form: a day off is applied only after the person confirms. */
    requestDateChange: (date: string) => check(date, () => changeEntryDate(date)),
    pending: pending?.reason ?? null,
    pendingDate: pending?.date ?? null,
    confirm: () => {
      pending?.proceed();
      setPending(null);
    },
    cancel: () => setPending(null),
  };
}
