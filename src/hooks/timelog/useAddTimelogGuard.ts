"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { COMPANY_HOLIDAY_NAMES_QUERY_KEY } from "@/constants/nonWorkingDay";
import { hrmsService } from "@/services/hrms.service";
import { holidayDateToIso } from "@/utils/holidayDates";
import { LEAVE_DAY_LABEL } from "@/utils/timelog/leaveDays";
import { toIsoDateKey } from "@/utils/timelog/weekDates";
import { nonWorkingDay, type NonWorkingDay } from "@/utils/timelog/nonWorkingDay";

/** Mandatory holidays in the company calendar, by ISO date. Optional holidays only apply when taken (then they are leave). */
function useCompanyHolidayNames(): Record<string, string> {
  const query = useQuery({
    queryKey: COMPANY_HOLIDAY_NAMES_QUERY_KEY,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      const res = await hrmsService.getCompanyHolidayCalendar();
      const names: Record<string, string> = {};
      for (const holiday of res.data?.holidays ?? []) {
        const iso = holidayDateToIso(holiday.holiday_date);
        if (iso && !holiday.is_optional) names[iso] = names[iso] ? `${names[iso]}, ${holiday.name}` : holiday.name;
      }
      return names;
    },
  });
  return useMemo(() => query.data ?? {}, [query.data]);
}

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
  const holidays = useCompanyHolidayNames();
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
