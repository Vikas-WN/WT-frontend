"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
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
    <li className={cn("px-4 py-3", highlighted && "bg-wt-brand-soft")}>
      <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
        <WithFace name={alert.employee_name} who={personKey({ email: alert.employee_email })}><span className="block font-medium text-wt-text">{alert.employee_name}</span>
          <span className="block text-xs text-wt-text-muted">{alert.manager_name ? COPY.manager(alert.manager_name) : COPY.noManager}</span></WithFace>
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
    <section aria-labelledby="overwork-title" className="wt-list-workspace">
      <div className="flex items-start gap-3 px-4 py-3">
        <AlarmClock className="mt-0.5 size-5 shrink-0 text-wt-warning" aria-hidden />
        <div>
          <h2 id="overwork-title" className="text-base font-semibold text-wt-text">{COPY.title}</h2>
          {open[0] ? <p className="mt-0.5 text-sm text-wt-text-muted">{COPY.description(open[0].limit_hours, open[0].weeks.length)}</p> : null}
        </div>
      </div>
      {open.length ? (
        <ul className="divide-y divide-wt-border border-t border-wt-border">
          {open.map((alert) => <OpenAlert key={alert.id} alert={alert} highlighted={alert.id === linked} onAnswer={() => setAnswering(alert)} />)}
        </ul>
      ) : null}
      {done.length ? (
        <details className="border-t border-wt-border px-4 py-2" open={done.some((alert) => alert.id === linked)}>
          <summary className="cursor-pointer text-sm font-medium text-wt-text-muted">{COPY.handled} ({done.length})</summary>
          <ul className="mt-2 divide-y divide-wt-border">
            {done.map((alert) => (
              <li key={alert.id} className="py-2 text-sm">
                <WithFace name={alert.employee_name} who={personKey({ email: alert.employee_email })}><span className="font-medium text-wt-text">{alert.employee_name}</span></WithFace>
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
