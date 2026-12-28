"use client";

import { DetailList } from "@/components/dashboard/ui/DetailList";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { LEARNING_COPY, TRAINING_DETAIL_COPY as COPY } from "@/constants/learning";
import { useTrainingAnalytics } from "@/hooks/learning/useLearningTrainings";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatUiStatusLabel } from "@/utils/statusLabel";

const FIGURE_LABELS: Record<string, string> = {
  enrolled_count: "Enrolled",
  completed_count: "Completed",
  average_score_percent: "Average score",
  average_attendance_percent: "Average attendance",
};

function figureText(key: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return key.endsWith("_percent") ? `${value}%` : String(value);
}

/** HR: how the training is doing, in one strip. */
export function TrainingFigures({ trainingId }: { trainingId: string }) {
  const { data, isLoading, isError, refetch } = useTrainingAnalytics(trainingId, true);
  const figures = Object.entries(data ?? {}).filter(([key]) => key !== "training_id");
  if (isError) return <p className="flex flex-wrap items-center gap-3 text-sm text-wt-text-muted">Couldn&apos;t load the figures. <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>{LEARNING_COPY.retry}</Button></p>;
  if (!isLoading && figures.length === 0) return <p className="text-sm text-wt-text-muted">{COPY.noAnalytics}</p>;
  const items = isLoading
    ? Object.entries(FIGURE_LABELS).map(([id, label]) => ({ id, label, value: "" }))
    : figures.map(([id, value]) => ({ id, label: FIGURE_LABELS[id] ?? formatUiStatusLabel(id), value: figureText(id, value) }));
  return <SummaryStrip label="Training figures" loading={isLoading} items={items} />;
}

const words = (value: unknown) => (String(value ?? "").trim() ? formatUiStatusLabel(String(value)) : undefined);

/** The training's own facts. */
export function TrainingFacts({ training }: { training: Record<string, unknown> }) {
  const deadline = String(training.completion_deadline ?? "").trim();
  return (
    <section aria-label={COPY.details} className="wt-list-workspace p-4">
      <h2 className="mb-3 text-sm font-semibold text-wt-text">{COPY.details}</h2>
      <DetailList
        columns={3}
        items={[
          { label: "Category", value: words(training.category) },
          { label: "Type", value: words(training.type) },
          { label: "Dates", value: `${formatApiDateDisplay(String(training.start_date ?? ""))} to ${formatApiDateDisplay(String(training.end_date ?? ""))}` },
          { label: "Mandatory", value: training.is_mandatory ? "Yes" : "No" },
          { label: "Finish by", value: deadline ? formatApiDateDisplay(deadline) : undefined },
          { label: "Description", value: String(training.description ?? "").trim() || undefined, wide: true },
        ]}
      />
    </section>
  );
}
