"use client";

import { Download } from "lucide-react";
import { useState } from "react";

import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { Button } from "@/components/ui/button";
import { LEAVE_YEAR_COPY as COPY, LEAVE_YEAR_SHEETS, REPORT_COPY } from "@/constants/reports";
import { useLeaveYearDownload } from "@/hooks/reports/useLopActions";

const YEARS_BACK = 3;

/** The yearly leave workbook. There is nothing to show on screen but what is in it, so the page is short. */
export function LeaveYearReportPageClient() {
  const { hasHrAccess } = useDashboardAccess();
  // Read once per mount; the list of years only needs to be right when the page opens.
  const [currentYear] = useState(() => new Date().getFullYear());
  // UI state: the year to download.
  const [year, setYear] = useState(currentYear);
  const download = useLeaveYearDownload(year);
  const years = Array.from({ length: YEARS_BACK + 1 }, (_, i) => String(currentYear - i));

  return (
    <ReportPage title={COPY.title} description={COPY.description} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      <section aria-labelledby="leave-year-sheets" className="wt-list-workspace max-w-3xl">
        <header className="wt-list-heading">
          <h2 id="leave-year-sheets" className="text-base font-semibold text-wt-text">{COPY.sheets}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <ToolbarFilterSelect id="leave-year" className="w-36 min-w-0" aria-label={COPY.year} digitsOnly  value={String(year)} onChange={(value) => value && setYear(Number(value))} options={years.map((value) => ({ value, label: value }))} />
            <Button type="button" variant="brand" disabled={download.isPending} onClick={() => download.mutate()}><Download className="size-4" aria-hidden />{download.isPending ? COPY.downloading : COPY.download}</Button>
          </div>
        </header>
        <WtTable aria-labelledby="leave-year-sheets">
          <TableHeader>
            <TableRow><TableHead scope="col">{COPY.sheet}</TableHead><TableHead scope="col">{COPY.rowsAre}</TableHead><TableHead scope="col">{COPY.holds}</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {LEAVE_YEAR_SHEETS.map(({ name, row, detail }) => (
              <TableRow key={name}>
                <TableCell className="font-medium">{name}</TableCell>
                <TableCell>{row}</TableCell>
                <TableCell className="max-w-none whitespace-normal text-wt-text-muted">{detail}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </WtTable>
      </section>
      <section className="max-w-3xl">
        <h2 className="text-base font-semibold text-wt-text">{COPY.countsTitle}</h2>
        <p className="mt-1 text-sm text-wt-text-muted">{COPY.counts}</p>
      </section>
    </ReportPage>
  );
}
