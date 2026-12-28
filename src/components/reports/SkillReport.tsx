"use client";

import { useMemo, useState } from "react";

import { SkillTable } from "@/components/reports/SkillTable";
import { BarTable } from "@/components/reports/parts/BarTable";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { FILTER_ALL, REPORT_COPY, SKILLS_COPY as COPY } from "@/constants/reports";
import { useSkillReport } from "@/hooks/reports/useHrReports";
import type { SkillPerson } from "@/types/reports";
import { countSkills } from "@/utils/reports/groupReport";

const FIGURES = [COPY.people, COPY.skills, COPY.single, COPY.none] as const;

function SkillFigures({ people }: { people: readonly SkillPerson[] }) {
  // UI state: the skill picked in the chart or the filter; it narrows the list below.
  const [skill, setSkill] = useState<string>(FILTER_ALL);
  const skills = useMemo(() => countSkills(people.map(({ primary, secondary }) => ({ primary, secondary: secondary.map((item) => item.skill) }))), [people]);
  const primary = skills.filter((row) => row.primary > 0);
  if (!people.length) return <EmptyState title={COPY.empty} description={COPY.emptyHint} />;

  return (
    <>
      <SummaryStrip
        label={COPY.summary}
        items={[
          { id: "people", label: COPY.people, value: people.length },
          { id: "skills", label: COPY.skills, value: primary.length },
          { id: "single", label: COPY.single, value: skills.filter((row) => row.primary + row.secondary === 1).length },
          { id: "none", label: COPY.none, value: people.filter((person) => !person.primary.length).length },
        ]}
      />
      {skills.length ? (
        <BarTable
          title={COPY.chart}
          hint={COPY.chartHint}
          rowHeader={COPY.skill}
          series={[{ label: COPY.primary, color: "one" }, { label: COPY.secondary, color: "three" }]}
          rows={skills.map((row) => ({
            key: row.name,
            label: row.name,
            name: <button type="button" aria-pressed={skill === row.name} aria-label={COPY.showPeople(row.name)} onClick={() => setSkill(skill === row.name ? FILTER_ALL : row.name)} className="min-h-6 text-left text-wt-text underline-offset-2 hover:underline aria-pressed:text-wt-brand aria-pressed:underline">{row.name}</button>,
            values: [row.primary, row.secondary],
          }))}
        />
      ) : null}
      <SkillTable people={people} skills={skills.map(({ name }) => name)} skill={skill} onSkill={setSkill} />
    </>
  );
}

/** Which skills people have, and where the company depends on one or two people. */
export function SkillReport() {
  const { hasHrAccess } = useDashboardAccess();
  const query = useSkillReport(hasHrAccess);
  return (
    <ReportPage title={COPY.title} description={COPY.description} onRefresh={() => void query.refetch()} refreshing={query.isFetching} denied={!hasHrAccess && REPORT_COPY.hrAdminOnly}>
      <ReportState query={query} figures={FIGURES}>{(people) => <SkillFigures people={people} />}</ReportState>
    </ReportPage>
  );
}
