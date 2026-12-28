"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { EmployeeLearningCatalog } from "@/components/learning-development/EmployeeLearningCatalog";
import { LearningPageShell } from "@/components/learning-development/LearningPageShell";
import { TeamTrainingCompletionPanel } from "@/components/learning-development/TeamTrainingCompletionPanel";
import { TrainingsTable } from "@/components/learning-development/TrainingsTable";
import { Button } from "@/components/ui/button";
import { LEARNING_COPY as COPY, TRAININGS_HREF } from "@/constants/learning";
import { useAuth } from "@/context/AuthContext";
import { useHrTrainingsList } from "@/hooks/learning/useLearningTrainings";

type Group = "active" | "cancelled" | "all";
const isCancelled = (row: { status?: unknown }) => String(row.status ?? "").toUpperCase() === "CANCELLED";

/** HR's overview: every training they run, the cancelled ones apart. */
function HrLearningOverview() {
  const { data: all = [], isLoading, isError, refetch } = useHrTrainingsList();
  // Which group of trainings is showing.
  const [group, setGroup] = useState<Group>("active");
  const cancelled = all.filter(isCancelled).length;
  const trainings = group === "all" ? all : all.filter((row) => (group === "cancelled") === isCancelled(row));
  return (
    <>
      <PageHero
        title={COPY.title}
        description={COPY.hrDescription}
        action={<Button nativeButton={false} render={<Link href={`${TRAININGS_HREF}?create=1`} />}><Plus aria-hidden />{COPY.newTraining}</Button>}
      />
      <section aria-label={COPY.trainings} className="wt-list-workspace">
        <ListToolbar
          filters={
            <SegmentedTabs
              label="Training group"
              value={group}
              onChange={(value) => setGroup(value as Group)}
              options={[
                { value: "active", label: `Active ${all.length - cancelled}` },
                { value: "cancelled", label: `Cancelled ${cancelled}` },
                { value: "all", label: `All ${all.length}` },
              ]}
            />
          }
          actions={<Button variant="ghost" nativeButton={false} render={<Link href={TRAININGS_HREF} />}>Search and edit</Button>}
        />
        {isLoading ? (
          <TableRowsSkeleton rows={8} columns={5} />
        ) : isError ? (
          <EmptyState title={COPY.loadFailed} description="Try again in a moment." action={<Button type="button" variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />
        ) : trainings.length === 0 ? (
          <EmptyState title={all.length === 0 ? COPY.noTrainings : "Nothing in this group"} description={all.length === 0 ? COPY.noTrainingsHint : "Try another group above."} />
        ) : (
          <TrainingsTable label={COPY.trainings} rows={trainings} />
        )}
      </section>
    </>
  );
}

export function LearningOverviewClient() {
  const { user } = useAuth();
  const roles = user?.roles ?? [];
  const hasHrAccess = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  const isManager = roles.includes("ROLE_MANAGER") || roles.includes("ROLE_DM");
  return (
    <LearningPageShell>
      {hasHrAccess ? (
        <HrLearningOverview />
      ) : (
        <>
          <PageHero title={COPY.title} description={COPY.employeeDescription} />
          <EmployeeLearningCatalog />
          {isManager ? <TeamTrainingCompletionPanel /> : null}
        </>
      )}
    </LearningPageShell>
  );
}
