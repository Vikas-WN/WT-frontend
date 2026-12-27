"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { MY_HOLIDAYS_QUERY_KEY } from "@/constants/nonWorkingDay";
import { hrmsService } from "@/services/hrms.service";
import { holidayDateToIso } from "@/utils/holidayDates";

/** Holiday names by ISO date (yyyy-mm-dd); two on one day are joined with ", ". */
export type HolidayNames = Record<string, string>;

export type CompanyHolidays = {
  /** Company-wide days off. */
  mandatory: HolidayNames;
  /** Optional holidays: a day off only for people who take one (it is then approved leave). */
  optional: HolidayNames;
};

const EMPTY: CompanyHolidays = { mandatory: {}, optional: {} };

const add = (names: HolidayNames, iso: string, name: string) => {
  names[iso] = names[iso] ? `${names[iso]}, ${name}` : name;
};

/** The holiday calendar this person follows (their profile's, else COMPANY), every year it holds, split into
 * mandatory and optional days. */
export function useCompanyHolidays(): CompanyHolidays {
  const query = useQuery({
    queryKey: MY_HOLIDAYS_QUERY_KEY,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async (): Promise<CompanyHolidays> => {
      const res = await hrmsService.getMyHolidayCalendar();
      const holidays: CompanyHolidays = { mandatory: {}, optional: {} };
      for (const holiday of res.data?.holidays ?? []) {
        const iso = holidayDateToIso(holiday.holiday_date);
        if (iso) add(holiday.is_optional ? holidays.optional : holidays.mandatory, iso, holiday.name);
      }
      return holidays;
    },
  });
  return useMemo(() => query.data ?? EMPTY, [query.data]);
}
