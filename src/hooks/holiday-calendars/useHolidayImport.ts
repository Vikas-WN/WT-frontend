"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HOLIDAY_PAGE_COPY as COPY } from "@/constants/holidayCalendarView";
import { holidayCalendarStorageQueryKey } from "@/hooks/holiday-calendars/useHolidayCalendarStorage";
import { showErrorToast } from "@/lib/toast";
import { holidayCalendarStorageService } from "@/services/holidayCalendarStorage.service";
import { normalizeHolidayCalendarSheets } from "@/utils/holidayCalendarTable";
import { parseSpreadsheetSheets } from "@/utils/parseSpreadsheetFile";

/** Reads the chosen file, checks that it holds holidays, and stores it as the calendar of `year`. */
export function useHolidayImport(year: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const sheets = await parseSpreadsheetSheets(file);
      if (!sheets.some((sheet) => sheet.parsed.columns.length)) throw new Error(COPY.noColumns);
      const rows = normalizeHolidayCalendarSheets(sheets);
      if (!rows.length) throw new Error(COPY.noRows);
      const uploadYear = Number(year);
      if (!Number.isFinite(uploadYear)) throw new Error(COPY.badYear);
      await holidayCalendarStorageService.uploadFile(file, uploadYear, rows);
      await queryClient.invalidateQueries({ queryKey: holidayCalendarStorageQueryKey(uploadYear) });
    },
    onError: (error) => showErrorToast(error instanceof Error ? error.message : COPY.uploadFailed),
  });
}
