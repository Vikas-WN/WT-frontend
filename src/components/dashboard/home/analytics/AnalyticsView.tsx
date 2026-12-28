"use client";

import { CompanyAnalytics } from "@/components/dashboard/home/analytics/CompanyAnalytics";
import { LeaveAnalytics } from "@/components/dashboard/home/analytics/LeaveAnalytics";
import { TimeAnalytics } from "@/components/dashboard/home/analytics/TimeAnalytics";
import { CardBody, CardEmpty, HomeCard } from "@/components/dashboard/home/HomeCard";
import { ANALYTICS_COPY as COPY, ANALYTICS_SCOPE_LABELS } from "@/constants/homeAnalytics";
import type { useAnalyticsView } from "@/hooks/analytics/useAnalyticsView";
import { useCompanyFacts } from "@/hooks/analytics/useCompanyFacts";
import { useMyTimeFacts, useTeamTimeFacts } from "@/hooks/analytics/useTimeFacts";

type ScopeProps = { today: Date; weeks: number };
const LOADING_ROWS = 6;

function MyTime({ today, weeks }: ScopeProps) {
  const query = useMyTimeFacts(today, weeks);
  return query.data ? <TimeAnalytics data={query.data} today={today} weeks={weeks} isTeam={false} /> : <Waiting title={ANALYTICS_SCOPE_LABELS.me} query={query} />;
}

function TeamTime({ today, weeks }: ScopeProps) {
  const query = useTeamTimeFacts(today, weeks);
  if (query.noTeam) return <HomeCard title={ANALYTICS_SCOPE_LABELS.team}><CardEmpty text={COPY.noTeam} /></HomeCard>;
  return query.data ? <TimeAnalytics data={query.data} today={today} weeks={weeks} isTeam /> : <Waiting title={ANALYTICS_SCOPE_LABELS.team} query={query} />;
}

function Company({ today, weeks }: ScopeProps) {
  const query = useCompanyFacts(today, weeks);
  return query.data ? <CompanyAnalytics data={query.data} thisWeek={query.thisWeek} /> : <Waiting title={ANALYTICS_SCOPE_LABELS.company} query={query} />;
}

function Waiting({ title, query }: { title: string; query: { isPending: boolean; isError: boolean; refetch: () => unknown } }) {
  return <HomeCard title={title}><CardBody query={{ ...query, data: undefined }} rows={LOADING_ROWS}>{() => null}</CardBody></HomeCard>;
}

const SCOPES = { me: MyTime, leave: LeaveAnalytics, team: TeamTime, company: Company } as const;

/** Charts to explore: my time and my leave for everyone, my team's for managers, the company's for HR and Admin. */
export function AnalyticsView({ view: { scope, weeks }, today }: { view: ReturnType<typeof useAnalyticsView>; today: Date }) {
  const Scope = SCOPES[scope];
  // A new period starts without filters: a picked week may not be in it.
  return <Scope key={`${scope}-${weeks}`} today={today} weeks={weeks} />;
}
