"use client";

import { Download, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { LopTable } from "@/components/dashboard/reports/LopTable";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { ToolbarFilterSelect } from "@/components/dashboard/ui/ToolbarFilterSelect";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LOP_COPY as COPY, MONTH_NAMES, REPORT_COPY } from "@/constants/reports";
import { useLopReport } from "@/hooks/reports/useHrReports";
import { useLopDownload, useLopSend } from "@/hooks/reports/useLopActions";

const MONTH_OPTIONS = MONTH_NAMES.map((label, index) => ({ value: String(index + 1), label }));
const FIGURES = [COPY.people, COPY.days] as const;

/** A number from the address bar when it is in range, else the fallback. */
function inRange(raw: string | null, min: number, max: number, fallback: number): number {
  const value = Number(raw);
  return Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

/** Loss of pay for one month: who, how many days, and the sheet for finance. */
export function LopReportPageClient() {
  const { hasHrAccess } = useDashboardAccess();
  const params = useSearchParams();
  // Read once: today only sets the period the page opens with, and the years on offer.
  const [today] = useState(() => new Date());
  // UI state: the month on show (a link can choose it), and whether the "send" confirmation is open.
  const [period, setPeriod] = useState(() => ({ year: inRange(params.get("year"), 2000, 2100, today.getFullYear()), month: inRange(params.get("month"), 1, 12, today.getMonth() + 1) }));
  const [confirming, setConfirming] = useState(false);

  const query = useLopReport(period.year, period.month, hasHrAccess);
  const report = query.data;
  const download = useLopDownload(period, report);
  const send = useLopSend(period, report, () => setConfirming(false));

  const label = report?.period_label ?? `${MONTH_NAMES[period.month - 1]} ${period.year}`;
  const years = [...new Set([today.getFullYear(), today.getFullYear() - 1, today.getFullYear() - 2, period.year])].sort((a, b) => b - a);

  return (
    <ReportPage
      title={COPY.title}
      description={COPY.description}
      onRefresh={() => void query.refetch()}
      refreshing={query.isFetching}
      denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}
      actions={
        <>
          <Button type="button" variant="outline" disabled={!report} onClick={() => setConfirming(true)}><Send className="size-4" aria-hidden />{COPY.send}</Button>
          <Button type="button" variant="brand" disabled={!report || download.isPending} onClick={() => download.mutate()}><Download className="size-4" aria-hidden />{download.isPending ? COPY.downloading : COPY.download}</Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <ToolbarFilterSelect id="lop-month" className="w-36 min-w-0" aria-label={COPY.month} value={String(period.month)} onChange={(value) => value && setPeriod((current) => ({ ...current, month: Number(value) }))} options={MONTH_OPTIONS} />
        <ToolbarFilterSelect id="lop-year" className="w-36 min-w-0" aria-label={COPY.year} digitsOnly value={String(period.year)} onChange={(value) => value && setPeriod((current) => ({ ...current, year: Number(value) }))} options={years.map((year) => ({ value: String(year), label: String(year) }))} />
        {report ? <p className="text-sm text-wt-text-muted">{COPY.generated(report.generated_on)}</p> : null}
      </div>
      <ReportState query={query} figures={FIGURES}>
        {(data) => (
          <>
            <SummaryStrip label={COPY.summary} items={[{ id: "people", label: COPY.people, value: data?.total_employees ?? 0 }, { id: "days", label: COPY.days, value: data?.total_lop_days ?? 0 }]} />
            <LopTable rows={data?.rows ?? []} period={label} />
          </>
        )}
      </ReportState>
      <ConfirmDialog open={confirming} title={COPY.sendTitle} description={COPY.sendText(label, report?.finance_email?.trim() || COPY.financeTeam)} confirmLabel={COPY.sendConfirm} loading={send.isPending} onConfirm={() => send.mutate()} onCancel={() => setConfirming(false)} />
    </ReportPage>
  );
}
