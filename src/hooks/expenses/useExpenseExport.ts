"use client";

import { useState } from "react";

import { ANY_EXPENSE_STATUS, EXPENSE_EXPORT_COPY as COPY } from "@/constants/expenses";
import { useExportExpenses } from "@/hooks/expenses/useExpenses";
import { showErrorToast } from "@/lib/toast";
import { compareApiDates, formatApiDate, isValidApiDate, todayApiDate } from "@/utils/apiDate";
import { downloadBlobFile } from "@/utils/parseSpreadsheetFile";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** The period to export: this month until something else is picked. */
export function useExpenseExport(onDone: () => void) {
  const request = useExportExpenses();
  // The form as typed; it becomes a request on Download.
  const [from, setFrom] = useState(() => {
    const today = new Date();
    return formatApiDate(new Date(today.getFullYear(), today.getMonth(), 1));
  });
  const [to, setTo] = useState(todayApiDate());
  const [status, setStatus] = useState<string>(ANY_EXPENSE_STATUS);

  return {
    from,
    to,
    status,
    setFrom,
    setTo,
    setStatus,
    working: request.isPending,
    valid: isValidApiDate(from) && isValidApiDate(to) && compareApiDates(from, to) <= 0,
    download: () =>
      request.mutate(
        { from, to, status },
        {
          onSuccess: (file) => {
            downloadBlobFile(COPY.filename, file);
            onDone();
          },
          onError: (error) => showErrorToast(toUserFriendlyApiErrorMessage(error, COPY.failed)),
        }
      ),
  };
}
