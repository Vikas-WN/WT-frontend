"use client";

import { useMutation } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { LEAVE_YEAR_COPY, LOP_COPY, MONTH_NAMES } from "@/constants/reports";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService, type LopReportData } from "@/services/hrms.service";
import { downloadBlob } from "@/utils/downloadBlob";

/** The server's own explanation when there is one. */
const reason = (error: unknown, fallback: string) => (error instanceof ApiError && error.message) || fallback;

type Period = { year: number; month: number };

export function useLopDownload({ year, month }: Period, report: LopReportData | null | undefined) {
  return useMutation({
    mutationFn: () => hrmsService.downloadLopReport({ year, month }),
    onSuccess: (blob) => {
      downloadBlob(blob, `LOP_Report_${report?.month_label ?? MONTH_NAMES[month - 1]}_${year}.xlsx`);
      showSuccessToast(LOP_COPY.downloaded);
    },
    onError: (error) => showErrorToast(reason(error, LOP_COPY.downloadFailed)),
  });
}

/** Emails the sheet to finance. Only ever called from the confirmation. */
export function useLopSend({ year, month }: Period, report: LopReportData | null | undefined, onSent: () => void) {
  return useMutation({
    mutationFn: () => hrmsService.sendLopReportToFinance({ year, month }),
    onSuccess: (response) => {
      showSuccessToast(LOP_COPY.sent(response?.data?.finance_email ?? report?.finance_email ?? LOP_COPY.financeTeam));
      onSent();
    },
    onError: (error) => showErrorToast(reason(error, LOP_COPY.sendFailed)),
  });
}

export function useLeaveYearDownload(year: number) {
  return useMutation({
    mutationFn: () => hrmsService.downloadYearlyLeaveReport({ year }),
    onSuccess: (blob) => {
      downloadBlob(blob, `Leave_Report_${year}.xlsx`);
      showSuccessToast(LEAVE_YEAR_COPY.downloaded(year));
    },
    onError: (error) => showErrorToast(reason(error, LEAVE_YEAR_COPY.failed)),
  });
}
