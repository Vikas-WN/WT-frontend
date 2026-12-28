"use client";

import { Download } from "lucide-react";
import { useMemo } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { HolidayWorkspace } from "@/components/dashboard/holiday-calendars/HolidayWorkspace";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { Button } from "@/components/ui/button";
import { HOLIDAY_PAGE_COPY as COPY } from "@/constants/holidayCalendarView";
import { useHolidayExport } from "@/hooks/holiday-calendars/useHolidayExport";
import { useHolidayYear } from "@/hooks/holiday-calendars/useHolidayYear";
import { filterHolidayRowsByYear } from "@/utils/holidayCalendarTable";

/** The company's holidays for everyone: this month first, the year one click away. */
export function AnnualCalendarPageClient() {
  const holidays = useHolidayYear();
  const { year } = holidays;
  const rows = useMemo(() => filterHolidayRowsByYear(holidays.rows, Number(year), Number(year)), [holidays.rows, year]);
  const exportFile = useHolidayExport(year, rows);

  return (
    <DashboardPageShell>
      <PageHero
        title={COPY.title}
        description={COPY.description}
        action={
          <Button variant="outline" type="button" disabled={!rows.length || holidays.status === "loading" || exportFile.isPending} onClick={() => exportFile.mutate()}>
            <Download aria-hidden />
            {exportFile.isPending ? COPY.exporting : COPY.export}
          </Button>
        }
      />
      <HolidayWorkspace holidays={holidays} rows={rows} emptyHint={COPY.emptyHint} />
    </DashboardPageShell>
  );
}
