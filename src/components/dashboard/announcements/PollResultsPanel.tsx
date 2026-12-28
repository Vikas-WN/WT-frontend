"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { Download } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PagedList } from "@/components/dashboard/ui/PagedList";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { POLL_COPY as COPY } from "@/constants/announcements";
import { usePollResults } from "@/hooks/announcements/useAnnouncements";
import type { PollPerson } from "@/types/announcement";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";
import { exportPollPdf } from "@/utils/pollPdf";

function People({ title, count, people, empty, id }: { title: string; count?: number; people: PollPerson[]; empty: string; id: string }) {
  return (
    <section className="border-t border-wt-border pt-4 first:border-t-0 first:pt-0">
      <h3 className="mb-1 flex items-baseline justify-between gap-3 text-sm font-semibold text-wt-text">
        <span className="min-w-0 break-words">{title}</span>
        {count === undefined ? null : <span className="shrink-0 text-xs font-normal tabular-nums text-wt-text-muted">{COPY.votes(count)}</span>}
      </h3>
      <PagedList
        items={people}
        idPrefix={id}
        empty={<p className="text-sm text-wt-text-muted">{empty}</p>}
        matches={(person, needle) => person.name.toLowerCase().includes(needle) || person.email.toLowerCase().includes(needle)}
        wrap={(rows) => <ul className="divide-y divide-wt-border">{rows}</ul>}
        renderItem={(person) => (
          <li key={person.email} className="flex items-center justify-between gap-3 py-2 text-sm">
            <WithFace name={person.name} who={personKey({ email: person.email })}><span className="block truncate text-wt-text">{person.name}</span><span className="block truncate text-xs text-wt-text-muted">{person.email}</span></WithFace>
            {person.voted_at ? <span className="shrink-0 text-xs tabular-nums text-wt-text-muted">{formatApiDateTimeDisplay(person.voted_at)}</span> : null}
          </li>
        )}
      />
    </section>
  );
}

/** For HR, admins and the person who posted it: who picked what, who hasn't voted, and a PDF of it all. */
export function PollResultsPanel({ announcementId, onClose }: { announcementId: number; onClose: () => void }) {
  const query = usePollResults(announcementId);
  const data = query.data;
  return (
    <SidePanel
      open
      width="lg"
      title={data?.question ?? COPY.resultsTitle}
      description={data ? `${data.title} · ${COPY.votedOf(data.total_voters, data.recipient_count)}` : undefined}
      onClose={onClose}
      footer={data ? <Button variant="outline" onClick={() => exportPollPdf(data)}><Download aria-hidden /> {COPY.exportPdf}</Button> : undefined}
    >
      {query.isLoading ? (
        <FormFieldsSkeleton rows={5} />
      ) : !data ? (
        <EmptyState title={COPY.loadError} action={<Button variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
      ) : (
        <div className="space-y-5">
          {data.options.map((option) => <People key={option.id} id={`poll-option-${option.id}`} title={option.label} count={option.votes} people={option.voters} empty={COPY.noVoters} />)}
          <People id="poll-not-voted" title={COPY.notVoted(data.not_voted.length)} people={data.not_voted} empty={COPY.everyoneVoted} />
        </div>
      )}
    </SidePanel>
  );
}
