"use client";

import { useState } from "react";

import { ApiError } from "@/api/error";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { SkillsSearchForm } from "@/components/dashboard/skills/SkillsSearchForm";
import { SkillsTable } from "@/components/dashboard/skills/SkillsTable";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { SKILLS_COPY as COPY } from "@/constants/skillsMatrix";
import { useSkillsSearch } from "@/hooks/skills/useSkillsSearch";
import { cn } from "@/lib/utils";
import type { SkillsInterpretation } from "@/types/skillsMatrix";

const DEFAULT_FREE_PERCENT = 50;

/** How the question was read, in words, so a wrong reading is noticed. */
function readingOf(read: SkillsInterpretation): string {
  const parts = [
    ...read.skills,
    ...(read.min_rating ? [COPY.rated(read.min_rating)] : []),
    ...(read.availability ? [COPY.free(read.min_free_percent ?? DEFAULT_FREE_PERCENT, read.availability)] : []),
  ];
  return parts.join(", ") || COPY.noSkills;
}

/** Skills matrix: ask a staffing question, see who matches, how they are rated and how free they are. */
export function SkillsMatrixPageClient() {
  // UI state: the text being typed, and the question that was asked.
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, error, isFetching, refetch } = useSkillsSearch(query);
  const ask = (text: string) => {
    setDraft(text);
    setQuery(text.trim());
  };
  const denied = error instanceof ApiError && error.status === 403;

  return (
    <DashboardPageShell>
      <div className="min-w-0 space-y-4">
        <PageHero title={COPY.title} description={COPY.subtitle} />
        {denied ? (
          <EmptyState title={COPY.deniedTitle} description={COPY.denied} />
        ) : (
          <>
            <SkillsSearchForm value={draft} onChange={setDraft} onSubmit={() => ask(draft)} onAsk={ask} />
            <section aria-label={COPY.list} aria-busy={isFetching} className="wt-list-workspace">
              {isLoading ? (
                <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={6} /></div>
              ) : isError || !data ? (
                <EmptyState title={COPY.errorTitle} description={COPY.errorBody} action={<Button type="button" variant="outline" onClick={() => void refetch()}>{COPY.retry}</Button>} />
              ) : (
                <>
                  <div className="wt-list-toolbar flex flex-wrap items-center justify-between gap-2 text-sm text-wt-text-muted">
                    <p className="min-w-0">{COPY.understoodAs} <span className="font-medium text-wt-text">{readingOf(data.interpretation)}</span></p>
                    <div className="flex items-center gap-2">
                      <span role="status" className="tabular-nums">{COPY.count(data.total)}</span>
                      {query ? <Button type="button" variant="ghost" size="sm" onClick={() => ask("")}>{COPY.clear}</Button> : null}
                    </div>
                  </div>
                  <div className={cn(isFetching && "opacity-60")}>
                    {data.people.length ? <SkillsTable people={data.people} skills={data.columns} /> : <EmptyState title={COPY.emptyTitle} description={COPY.emptyBody} action={<Button type="button" variant="outline" onClick={() => ask("")}>{COPY.clear}</Button>} />}
                  </div>
                </>
              )}
            </section>
            {data?.suggestions.length ? (
              <section aria-labelledby="popular-skills">
                <h2 id="popular-skills" className="mb-1 text-sm font-medium text-wt-text">{COPY.popular}</h2>
                <div className="flex flex-wrap gap-1">
                  {data.suggestions.map(({ skill, people }) => (
                    <Button key={skill} type="button" variant="ghost" size="sm" aria-label={COPY.popularCount(skill, people)} onClick={() => ask(skill)}>
                      {skill} <span className="tabular-nums text-wt-text-muted">{people}</span>
                    </Button>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </div>
    </DashboardPageShell>
  );
}
