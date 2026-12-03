"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlarmClock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PULSE_QUERY_KEYS } from "@/constants/pulse";
import { useSubmissionCycles } from "@/hooks/pulse/usePulse";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import { pastOpenMonths, type PastOpenMonth } from "@/utils/pulse/pastWindows";
import { currentMonthKey, formatMonthLabel } from "@/utils/pulseMonth";

/** HR's reminder, on every Pulse tab, while a month before the current one still has its review window open. */
export function PastWindowsReminder() {
  const cycles = useSubmissionCycles();
  const client = useQueryClient();
  const [closing, setClosing] = useState<PastOpenMonth | null>(null);
  const current = currentMonthKey();
  const stale = pastOpenMonths(cycles.data ?? [], current);

  const close = useMutation({
    mutationFn: async (target: PastOpenMonth) => {
      for (const id of target.close) await hrmsService.updateSubmissionCycle(id, { manual_closed: true });
      return target.month;
    },
    onSuccess: (month) => {
      notifySuccess(`${formatMonthLabel(month)} review window closed.`);
      setClosing(null);
      void client.invalidateQueries({ queryKey: PULSE_QUERY_KEYS.all });
    },
    onError: () => notifyError("Couldn't close the window. Please try again."),
  });

  if (stale.length === 0) return null;
  return (
    <div className="space-y-2" role="status" aria-label="Windows to close">
      {stale.map((item) => (
        <div key={item.month} className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3">
          <AlarmClock className="size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <p className="min-w-0 flex-1 text-sm text-wt-text">
            <span className="font-semibold">{formatMonthLabel(item.month)} is still open.</span>{" "}
            <span className="text-wt-text-muted">It&apos;s {formatMonthLabel(current)} now: close it once the late reviews are in.</span>
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => setClosing(item)}>
            Close {formatMonthLabel(item.month)}
          </Button>
        </div>
      ))}
      <ConfirmDialog
        open={closing != null}
        title={closing ? `Close the ${formatMonthLabel(closing.month)} window?` : ""}
        description="Employees and managers can no longer fill in or review that month until it is opened again."
        confirmLabel="Close window"
        loading={close.isPending}
        onCancel={() => setClosing(null)}
        onConfirm={() => closing && close.mutate(closing)}
      />
    </div>
  );
}
