"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type ReactNode } from "react";
import { TrainingsTable } from "@/components/learning-development/TrainingsTable";
import { LEARNING_COPY as COPY } from "@/constants/learning";
import { useMyTrainingsList, useOpenTrainingsList } from "@/hooks/learning/useLearningTrainings";
import { hrmsService } from "@/services/hrms.service";
import { notifyError } from "@/lib/notify";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";

/** How far they are: "Completed", a bar with the share done, or simply "Enrolled". */
function Progress({ row, name }: { row: Record<string, unknown>; name: string }) {
  if (String(row.enrollment_status ?? "").toUpperCase() === "COMPLETED") return <span className="font-medium text-wt-success">Completed</span>;
  const progress = Math.round(Number(row.progress_percent ?? 0));
  if (!(progress > 0)) return <span className="text-wt-text-muted">{COPY.enrolled}</span>;
  return (
    <span className="inline-flex items-center gap-2 tabular-nums text-wt-text">
      <span role="progressbar" aria-label={`${name} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1.5 w-20 overflow-hidden rounded-full bg-wt-surface-3">
        <span className="block h-full rounded-full bg-wt-brand" style={{ width: `${Math.min(100, progress)}%` }} />
      </span>
      {progress}%
    </span>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <div>
        <h2 className="text-base font-semibold text-wt-text">{title}</h2>
        <p className="mt-0.5 max-w-[84ch] text-sm text-wt-text-muted">{description}</p>
      </div>
      <div className="wt-list-workspace">{children}</div>
    </section>
  );
}

function Failed({ title, onRetry }: { title: string; onRetry: () => void }) {
  return <EmptyState title={title} description="Try again in a moment." action={<Button type="button" variant="outline" onClick={onRetry}>{COPY.retry}</Button>} />;
}


/** My trainings first, then the open ones anyone can join. */
export function EmployeeLearningCatalog() {
  const qc = useQueryClient();
  const openQ = useOpenTrainingsList();
  const mineQ = useMyTrainingsList();
  // UI state: which training's Enroll button is mid-request.
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  // Business rule: during the notice period an employee keeps their assigned
  // trainings but can't enroll in new ones (the backend enforces it too).
  const { isServingNotice } = useDashboardAccess();

  const myTrainings = useMemo(() => mineQ.data ?? [], [mineQ.data]);
  const enrolledIds = useMemo(() => new Set(myTrainings.map((row) => String(row.id ?? "").trim())), [myTrainings]);
  const openTrainings = useMemo(() => openQ.data ?? [], [openQ.data]);

  const enrollMut = useMutation({
    mutationFn: (trainingId: string) => hrmsService.selfEnrollTraining(trainingId),
    onSuccess: async (_data, trainingId) => {
      await qc.invalidateQueries({ queryKey: ["learning", "trainings", "mine"] });
      await qc.invalidateQueries({ queryKey: ["learning", "trainings", "open"] });
      await qc.invalidateQueries({ queryKey: ["learning", "my-marks", trainingId] });
    },
  });

  const enroll = (trainingId: string) => {
    setEnrollingId(trainingId);
    enrollMut.mutate(trainingId, {
      onSettled: () => setEnrollingId(null),
      onError: (e) => notifyError(e instanceof Error ? e.message : String(e)),
    });
  };

  const sortedOpen = useMemo(
    () =>
      [...openTrainings].sort((a, b) =>
        String(a.name ?? "").localeCompare(String(b.name ?? ""), undefined, {
          sensitivity: "base",
        })
      ),
    [openTrainings]
  );

  return (
    <div className="space-y-6">
      <Section title={COPY.mine} description={COPY.mineHint}>
        {mineQ.isLoading ? (
          <TableRowsSkeleton rows={3} columns={5} />
        ) : mineQ.isError ? (
          <Failed title={COPY.mineFailed} onRetry={() => void mineQ.refetch()} />
        ) : myTrainings.length === 0 ? (
          <p className="px-4 py-3 text-sm text-wt-text-muted">{COPY.mineEmpty}</p>
        ) : (
          <TrainingsTable label={COPY.mine} rows={myTrainings} last={{ heading: "Progress", render: (row, _id, name) => <Progress row={row} name={name} /> }} />
        )}
      </Section>

      <Section title={COPY.open} description={COPY.openHint}>
        {openQ.isLoading ? (
          <TableRowsSkeleton rows={5} columns={5} />
        ) : isServingNotice ? (
          <p className="px-4 py-3 text-sm text-wt-text-muted">{COPY.onNotice}</p>
        ) : openQ.isError ? (
          <Failed title={COPY.loadFailed} onRetry={() => void openQ.refetch()} />
        ) : sortedOpen.length === 0 ? (
          <p className="px-4 py-3 text-sm text-wt-text-muted">{COPY.openEmpty}</p>
        ) : (
          <TrainingsTable
            label={COPY.open}
            rows={sortedOpen}
            showStatus={false}
            last={{
              heading: COPY.enroll,
              hideHeading: true,
              render: (_row, id, name) => {
                const busy = enrollMut.isPending && enrollingId === id;
                return enrolledIds.has(id) ? (
                  <span className="text-wt-text-muted">{COPY.enrolled}</span>
                ) : (
                  <Button variant="outline" size="sm" type="button" disabled={busy} aria-label={`${COPY.enroll} in ${name}`} onClick={() => enroll(id)}>{busy ? COPY.enrolling : COPY.enroll}</Button>
                );
              },
            }}
          />
        )}
      </Section>
    </div>
  );
}
