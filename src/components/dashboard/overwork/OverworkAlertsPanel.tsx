"use client";

import { AlarmClock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { OverworkAnswerDialog } from "@/components/dashboard/overwork/OverworkAnswerDialog";
import { OverworkWeeks } from "@/components/dashboard/overwork/OverworkWeeks";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { OVERWORK_COPY as COPY } from "@/constants/overwork";
import { useOverworkAlerts } from "@/hooks/overwork/useOverworkAlerts";
import { cn } from "@/lib/utils";
import type { OverworkAlert } from "@/types/overwork";
import { formatApiDateDisplay } from "@/utils/apiDate";

function OpenAlert({ alert, highlighted, onAnswer }: { alert: OverworkAlert; highlighted: boolean; onAnswer: () => void }) {
  return (
    <li className={cn("rounded-2xl border border-wt-border bg-wt-surface-1 p-4", highlighted && "ring-2 ring-wt-brand")}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-wt-text">{alert.employee_name}</p>
          <p className="text-xs text-wt-text-muted">{alert.manager_name ? COPY.manager(alert.manager_name) : COPY.noManager}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {alert.escalated ? <WtStatusBadge tone="danger">{COPY.escalated}</WtStatusBadge> : null}
          <Button size="sm" variant="outline" onClick={onAnswer}>{COPY.answer}</Button>
        </div>
      </div>
      <OverworkWeeks alert={alert} />
    </li>
  );
}

/** People whose weeks have been too long. Renders nothing when there is nothing to say, so it can sit above any page. */
export function OverworkAlertsPanel() {
  const linked = Number(useSearchParams().get("overwork"));
  const alerts = useOverworkAlerts().data ?? [];
  // UI state: the alert being answered.
  const [answering, setAnswering] = useState<OverworkAlert | null>(null);
  const open = alerts.filter((alert) => alert.status === "open");
  const done = alerts.filter((alert) => alert.status === "done");
  if (alerts.length === 0) return null;

  return (
    <section aria-labelledby="overwork-title" className="space-y-4 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <AlarmClock className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
        <div>
          <h2 id="overwork-title" className="text-base font-semibold text-wt-text">{COPY.title}</h2>
          {open[0] ? <p className="mt-0.5 text-sm text-wt-text-muted">{COPY.description(open[0].limit_hours, open[0].weeks.length)}</p> : null}
        </div>
      </div>
      {open.length ? (
        <ul className="grid gap-3 lg:grid-cols-2">
          {open.map((alert) => <OpenAlert key={alert.id} alert={alert} highlighted={alert.id === linked} onAnswer={() => setAnswering(alert)} />)}
        </ul>
      ) : null}
      {done.length ? (
        <details open={done.some((alert) => alert.id === linked)}>
          <summary className="cursor-pointer text-sm font-medium text-wt-text-muted">{COPY.handled} ({done.length})</summary>
          <ul className="mt-2 divide-y divide-wt-border">
            {done.map((alert) => (
              <li key={alert.id} className="py-2 text-sm">
                <p className="font-medium text-wt-text">{alert.employee_name}</p>
                <p className="text-wt-text-muted">{COPY.handledBy(alert.action_label ?? "", alert.acknowledged_by ?? "", formatApiDateDisplay(alert.acknowledged_at))}</p>
                {alert.note ? <p className="text-wt-text-muted [overflow-wrap:anywhere]">{alert.note}</p> : null}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {answering ? <OverworkAnswerDialog alert={answering} onClose={() => setAnswering(null)} /> : null}
    </section>
  );
}
