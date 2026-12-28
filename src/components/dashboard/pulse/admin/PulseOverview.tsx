"use client";

import { useCallback, useState } from "react";

import { CycleHighlights } from "@/components/dashboard/pulse/admin/overview/CycleHighlights";
import { MonthProgress } from "@/components/dashboard/pulse/admin/overview/MonthProgress";
import { WaitingList } from "@/components/dashboard/pulse/admin/overview/WaitingList";
import { ExportButtons } from "@/components/dashboard/pulse/admin/ExportButtons";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { MonthSwitcher } from "@/components/dashboard/pulse/shared/MonthSwitcher";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EMPLOYEE_STAGE_LABEL } from "@/constants/pulseFollowUp";
import { usePulseInsights } from "@/hooks/pulse/usePulse";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { PulseFollowUp } from "@/types/kpi";
import { currentMonthKey, formatMonthLabel } from "@/utils/pulseMonth";
import { plural } from "@/utils/pulse/insightsReading";
import { overviewReport } from "@/utils/pulse/overviewReport";
import { autoNudgeNote, waitingTone } from "@/utils/pulse/reminders";

const EMPLOYEE_STAGE_TEXT = { NOT_STARTED: "text-wt-danger", DRAFT: "", SENT_BACK: "text-wt-warning" } as const;
const WAIT_TEXT = { calm: "", warning: "text-wt-warning", danger: "text-wt-danger" } as const;

/** Name without the "| Webknot" suffix, for compact lists. */
function short(name: string): string {
  return name.split("|")[0].trim();
}

type ReminderTarget = { audience: "EMPLOYEES" | "MANAGERS"; ids?: number[]; name?: string };

/**
 * The CEO / HR landing page for Pulse: how far the month's reviews have got, who is holding them up (with one-click
 * reminders), and how the current cycle is going — top performers, who needs attention, and which managers rate out
 * of line with their teams.
 */
export function PulseOverview({ onOpenTab }: { onOpenTab: (tab: "submissions" | "insights") => void }) {
  const [month, setMonth] = useState(currentMonthKey);
  const [tick, setTick] = useState(0);
  const followUp = useLoad<PulseFollowUp>(() => hrmsService.getPulseFollowUp(month), [month, tick]);
  // The cycle holding the chosen month (the API accepts a month as the cycle key).
  const insights = usePulseInsights({ cycleKey: month });
  const [confirm, setConfirm] = useState<ReminderTarget | null>(null);
  const [sending, setSending] = useState(false);
  // "Now" for the reminder cooldowns; refreshed whenever the list reloads.
  const [now, setNow] = useState(() => Date.now());

  const remind = useCallback(async () => {
    if (!confirm) return;
    setSending(true);
    try {
      const res = await hrmsService.sendPulseReminders(month, confirm.audience, confirm.ids);
      notifySuccess(
        res.sent
          ? `Reminder sent to ${plural(res.sent, "person", "people")}${res.skipped_recent ? `, ${res.skipped_recent} reminded recently, skipped` : ""}.`
          : "Nobody needed a reminder: they were all reminded in the last 12 hours."
      );
      setConfirm(null);
      setTick((t) => t + 1);
      setNow(Date.now());
    } catch {
      notifyError("Couldn't send the reminders. Please try again.");
    } finally {
      setSending(false);
    }
  }, [confirm, month]);

  const data = followUp.data;
  const report = insights.data?.cycle;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthSwitcher value={month} onChange={setMonth} />
        <ExportButtons build={() => overviewReport(month, data, report)} disabled={!data} />
      </div>

      {followUp.status === "loading" && !data ? (
        <TableRowsSkeleton rows={6} columns={2} />
      ) : !data ? (
        <LoadFailed what="the overview" onRetry={() => setTick((t) => t + 1)} />
      ) : (
        <>
          <MonthProgress data={data} />
          <div className="grid grid-cols-1 items-start gap-x-8 gap-y-6 border-t border-wt-border pt-5 lg:grid-cols-2">
            <WaitingList
              title="Waiting on employees"
              description={`Haven't submitted, or have to redo it. Reminders go in-app and by email. ${autoNudgeNote(data.month)}`}
              people={data.employees}
              month={month}
              now={now}
              detail={(e) => <>{e.emp_id ? `${e.emp_id}, ` : ""}<span className={EMPLOYEE_STAGE_TEXT[e.stage]}>{EMPLOYEE_STAGE_LABEL[e.stage].toLowerCase()}</span></>}
              emptyTitle="Everyone has submitted."
              emptyDescription={`Nobody owes a ${formatMonthLabel(data.month)} review.`}
              onRemindAll={() => setConfirm({ audience: "EMPLOYEES" })}
              onNudge={(e) => setConfirm({ audience: "EMPLOYEES", ids: [e.id], name: short(e.name) })}
            />
            <WaitingList
              title="Waiting on managers"
              description={`Reviews submitted to them and not yet passed to HR. Amber from 3 days, red from 7. ${autoNudgeNote(data.month)}`}
              people={data.managers}
              month={month}
              now={now}
              detail={(m) => <>{plural(m.pending, "review")}, <span className={WAIT_TEXT[waitingTone(m.oldest_days)]}>{m.oldest_days === 0 ? "oldest from today" : `oldest ${plural(m.oldest_days, "day")}`}</span></>}
              emptyTitle="No reviews waiting on managers."
              onRemindAll={() => setConfirm({ audience: "MANAGERS" })}
              onNudge={(m) => setConfirm({ audience: "MANAGERS", ids: [m.id], name: short(m.name) })}
            />
          </div>
        </>
      )}

      {report ? <CycleHighlights report={report} month={month} onOpenInsights={() => onOpenTab("insights")} /> : insights.isLoading ? <TableRowsSkeleton rows={4} columns={3} /> : null}

      <ConfirmDialog
        open={confirm !== null}
        title={
          confirm?.name
            ? `Nudge ${confirm.name}?`
            : confirm?.audience === "EMPLOYEES"
              ? "Remind employees?"
              : "Remind managers?"
        }
        description={
          confirm?.name
            ? `${confirm.name} gets an in-app notification and an email about their ${formatMonthLabel(month)} ${confirm.audience === "EMPLOYEES" ? "review" : "team reviews"}.`
            : confirm?.audience === "EMPLOYEES"
              ? `Everyone who hasn't submitted their ${formatMonthLabel(month)} review, or has to redo it, gets an in-app notification and an email. Anyone reminded in the last 12 hours is skipped.`
              : `Every manager with ${formatMonthLabel(month)} reviews waiting gets an in-app notification and an email. Anyone reminded in the last 12 hours is skipped.`
        }
        confirmLabel={confirm?.name ? "Send nudge" : "Send reminders"}
        loading={sending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void remind()}
      />
    </div>
  );
}
