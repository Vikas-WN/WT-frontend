"use client";

import { useMemo } from "react";

import { BenchTable } from "@/components/reports/BenchTable";
import { BarTable } from "@/components/reports/parts/BarTable";
import { ReportPage } from "@/components/reports/parts/ReportPage";
import { ReportState } from "@/components/reports/parts/ReportState";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { BENCH_COPY as COPY, REPORT_COPY } from "@/constants/reports";
import { useBenchReport, useSkillReport } from "@/hooks/reports/useHrReports";
import { BENCH_BANDS, benchBandId } from "@/utils/reports/groupReport";

const FIGURES = [COPY.onBench, COPY.longest, COPY.over60, COPY.investment] as const;
const LONG_DAYS = 60;

/** HR only, like the API behind it. */
export function BenchReport() {
  const { userRoles } = useDashboardAccess();
  const isHr = userRoles.includes("ROLE_HR");
  const query = useBenchReport(isHr, true);
  const skillQuery = useSkillReport(isHr);
  const skills = useMemo(() => (skillQuery.data ? new Map(skillQuery.data.map((person) => [person.email.toLowerCase(), [...person.primary, ...person.secondary.map(({ skill }) => skill)]])) : undefined), [skillQuery.data]);

  return (
    <ReportPage title={COPY.title} description={COPY.description} onRefresh={() => void query.refetch()} refreshing={query.isFetching} denied={!isHr && REPORT_COPY.hrOnly}>
      <ReportState query={query} figures={FIGURES}>
        {(people) => {
          const bench = people.filter((row) => !row.investment);
          const known = bench.flatMap((row) => (row.days === null ? [] : [row.days]));
          const long = known.filter((days) => days > LONG_DAYS).length;
          return (
            <>
              <SummaryStrip
                label={COPY.summary}
                items={[
                  { id: "bench", label: COPY.onBench, value: bench.length },
                  { id: "longest", label: COPY.longest, value: known.length ? COPY.days(Math.max(...known)) : "—" },
                  { id: "long", label: COPY.over60, value: long, tone: long ? "warning" : "default" },
                  { id: "investment", label: COPY.investment, value: people.length - bench.length },
                ]}
              />
              {known.length ? <BarTable title={COPY.chart} rowHeader={COPY.length} series={[{ label: REPORT_COPY.peopleLabel, color: "one" }]} rows={BENCH_BANDS.map(({ id, name }) => ({ key: id, label: name, values: [known.filter((days) => benchBandId(days) === id).length] }))} /> : null}
              <BenchTable people={people} skills={skills} />
            </>
          );
        }}
      </ReportState>
    </ReportPage>
  );
}
