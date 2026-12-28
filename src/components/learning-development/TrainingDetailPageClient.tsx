"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { TrainingStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { AssessmentsTab } from "@/components/learning-development/detail/AssessmentsTab";
import { AttendanceTab } from "@/components/learning-development/detail/AttendanceTab";
import { MaterialsTab } from "@/components/learning-development/detail/MaterialsTab";
import { TrainingFacts, TrainingFigures } from "@/components/learning-development/detail/OverviewTab";
import { ScoresTab } from "@/components/learning-development/detail/ScoresTab";
import { SessionsTab } from "@/components/learning-development/detail/SessionsTab";
import { TabPane } from "@/components/learning-development/detail/TabPane";
import { TraineesTab } from "@/components/learning-development/detail/TraineesTab";
import { TrainersTab } from "@/components/learning-development/detail/TrainersTab";
import { EmployeeTrainingMyMarks } from "@/components/learning-development/EmployeeTrainingMyMarks";
import { LearningPageShell } from "@/components/learning-development/LearningPageShell";
import { TrainingStatusControl } from "@/components/learning-development/TrainingStatusControl";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LEARNING_COPY, TRAINING_DETAIL_COPY as COPY, trainingHref, TRAININGS_HREF } from "@/constants/learning";
import { LEARNING_BASE } from "@/constants/learningNav";
import { useAuth } from "@/context/AuthContext";
import { useTrainingDetail } from "@/hooks/learning/useLearningTrainings";

const HR_TABS = [
  { value: "overview", label: "Overview" },
  { value: "sessions", label: "Sessions" },
  { value: "trainers", label: "Trainers" },
  { value: "participants", label: "Trainees" },
  { value: "attendance", label: "Attendance" },
  { value: "materials", label: "Materials" },
  { value: "assessments", label: "Assessments" },
  { value: "scores", label: "Scores" },
];
const EMPLOYEE_TABS = HR_TABS.filter(({ value }) => ["overview", "materials", "assessments", "scores"].includes(value));
/** Older links used other names for some tabs. */
const TAB_ALIASES: Record<string, string> = { analytics: "overview", marks: "scores", scored: "scores" };

export function TrainingDetailPageClient({ trainingId }: { trainingId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const requested = useSearchParams().get("tab") ?? "overview";
  const { user } = useAuth();
  const roles = user?.roles ?? [];
  const hasHrAccess = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  const tabs = hasHrAccess ? HR_TABS : EMPLOYEE_TABS;
  const wanted = TAB_ALIASES[requested] ?? requested;
  const tab = tabs.some(({ value }) => value === wanted) ? wanted : "overview";

  const tid = trainingId.trim();
  const { data: training, isLoading, isError, error, refetch } = useTrainingDetail(tid, Boolean(tid), { employeeView: !hasHrAccess });
  const status = String(training?.status ?? "DRAFT").trim().toUpperCase() || "DRAFT";
  const refresh = () => {
    router.refresh();
    void queryClient.invalidateQueries({ queryKey: ["learning"] });
  };

  return (
    <LearningPageShell>
      <header className="space-y-1.5">
        <Link href={hasHrAccess ? TRAININGS_HREF : LEARNING_BASE} className="inline-flex min-h-6 items-center gap-1 text-sm text-wt-text-muted hover:text-wt-text">
          <ChevronLeft className="size-4" aria-hidden />{hasHrAccess ? LEARNING_COPY.back : LEARNING_COPY.backEmployee}
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.015em] text-wt-text [overflow-wrap:anywhere]">{String(training?.name ?? `Training ${tid}`)}</h1>
            {training ? <TrainingStatusBadge status={status} /> : null}
          </div>
          <div className="flex items-center gap-2">
            {hasHrAccess && training ? <TrainingStatusControl trainingId={tid} currentStatus={status} /> : null}
            <RefreshIconButton onClick={refresh} label={COPY.refresh} />
          </div>
        </div>
      </header>

      <PageTabs aria-label={COPY.sections} value={tab} onValueChange={(value) => router.push(`${trainingHref(tid)}?tab=${value}`)} items={tabs} />

      {tab === "overview" ? (
        isError ? (
          <EmptyState title={COPY.notFound} description={error instanceof Error ? error.message : undefined} action={<Button type="button" variant="outline" onClick={() => void refetch()}>{LEARNING_COPY.retry}</Button>} />
        ) : (
          <>
            {hasHrAccess ? <TrainingFigures trainingId={tid} /> : null}
            {isLoading || !training ? <Skeleton className="h-40 w-full" /> : <TrainingFacts training={training} />}
          </>
        )
      ) : null}
      {tab === "sessions" ? <SessionsTab trainingId={tid} /> : null}
      {tab === "trainers" ? <TrainersTab trainingId={tid} /> : null}
      {tab === "participants" ? <TraineesTab trainingId={tid} /> : null}
      {tab === "attendance" ? <AttendanceTab trainingId={tid} /> : null}
      {tab === "materials" ? <MaterialsTab trainingId={tid} canManage={hasHrAccess} /> : null}
      {tab === "assessments" ? <AssessmentsTab trainingId={tid} canManage={hasHrAccess} /> : null}
      {tab === "scores" && hasHrAccess ? <ScoresTab trainingId={tid} /> : null}
      {tab === "scores" && !hasHrAccess ? <TabPane title="My scores" description="Your published assessment scores for this training."><EmployeeTrainingMyMarks trainingId={tid} /></TabPane> : null}
    </LearningPageShell>
  );
}
