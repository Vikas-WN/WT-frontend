"use client";

import { useMutation } from "@tanstack/react-query";
import { HOLIDAY_PAGE_COPY as COPY } from "@/constants/holidayCalendarView";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { holidayCalendarStorageService } from "@/services/holidayCalendarStorage.service";
import type { HolidayCalendarRow } from "@/utils/holidayCalendarTable";
import { downloadHolidayRowsAsCsv } from "@/utils/holidayRows";

/** Downloads the stored file; when that fails, the holidays on screen as a CSV. */
export function useHolidayExport(year: string, rows: HolidayCalendarRow[]) {
  return useMutation({
    mutationFn: async () => {
      if (!rows.length) throw new Error(COPY.exportEmpty);
      await holidayCalendarStorageService.downloadStoredFile(Number(year)).catch(() => downloadHolidayRowsAsCsv(rows, year));
    },
    onSuccess: () => showSuccessToast(COPY.downloaded(year)),
    onError: (error) => showErrorToast(error instanceof Error ? error.message : COPY.exportFailed),
  });
}
