"use client";

import { Download, Upload } from "lucide-react";
import { useRef } from "react";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { HolidayWorkspace } from "@/components/dashboard/holiday-calendars/HolidayWorkspace";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { Button } from "@/components/ui/button";
import { HOLIDAY_PAGE_COPY as COPY } from "@/constants/holidayCalendarView";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { useHolidayImport } from "@/hooks/holiday-calendars/useHolidayImport";
import { useHolidayYear } from "@/hooks/holiday-calendars/useHolidayYear";
import { downloadHolidayRowsAsCsv } from "@/utils/holidayRows";

const ACCEPT = ".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Where HR stores the company's holiday calendar, one file per year. */
export function HolidayCalendarsPageClient() {
  const { hasHrAccess } = useDashboardAccess();
  const fileInput = useRef<HTMLInputElement>(null);
  const holidays = useHolidayYear();
  const importFile = useHolidayImport(holidays.year);
  const busy = holidays.status === "loading" || importFile.isPending;

  // A courtesy: the backend refuses the upload as well.
  if (!hasHrAccess) return <AccessRestricted message={COPY.setupNoAccess} />;

  return (
    <DashboardPageShell>
      <PageHero
        title={COPY.setupTitle}
        description={COPY.setupDescription}
        action={
          <>
            <Button variant="outline" type="button" disabled={busy || !holidays.rows.length} onClick={() => downloadHolidayRowsAsCsv(holidays.rows, holidays.year)}>
              <Download aria-hidden />
              {COPY.export}
            </Button>
            <Button variant="brand" type="button" disabled={busy} onClick={() => fileInput.current?.click()}>
              <Upload aria-hidden />
              {importFile.isPending ? COPY.importing : COPY.import}
            </Button>
          </>
        }
      />
      <input
        ref={fileInput}
        type="file"
        accept={ACCEPT}
        className="hidden"
        aria-label={COPY.import}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) importFile.mutate(file);
        }}
      />
      <HolidayWorkspace
        holidays={holidays}
        rows={holidays.rows}
        emptyHint={COPY.setupEmptyHint}
        note={holidays.fileName ? `${COPY.file(holidays.fileName)}. ${COPY.importHint}` : null}
      />
    </DashboardPageShell>
  );
}
