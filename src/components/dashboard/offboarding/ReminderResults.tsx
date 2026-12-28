import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import type { ExitSurveyBulkResendItemResult } from "@/types/exit-interview";

const TONE = { SENT: "success", FAILED: "danger", SKIPPED: "warning" } as const;
const LABEL = { SENT: "Sent", FAILED: "Failed", SKIPPED: "Skipped" } as const;

/** What happened to each reminder of the last batch. */
export function ReminderResults({ results, onDismiss }: { results: ExitSurveyBulkResendItemResult[]; onDismiss: () => void }) {
  return (
    <section aria-label={COPY.results} className="border-b border-wt-border px-4 py-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-wt-text">{COPY.results}</h3>
        <Button type="button" size="xs" variant="ghost" onClick={onDismiss}>{COPY.dismiss}</Button>
      </div>
      <ul className="mt-2 max-h-48 divide-y divide-wt-border overflow-y-auto">
        {results.map(({ emp_id: empId, employee_name: name, email, status, message }) => (
          <li key={`${empId}-${status}`} className="flex items-start gap-3 py-2">
            <WtStatusBadge tone={TONE[status as keyof typeof TONE] ?? "warning"}>{LABEL[status as keyof typeof LABEL] ?? status}</WtStatusBadge>
            <PersonFace name={name || empId} who={personKey({ email, empId })} />
            <div className="min-w-0">
              <p className="font-medium text-wt-text">{[name || empId, email].filter(Boolean).join(" · ")}</p>
              <p className="text-xs text-wt-text-muted">{message}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
