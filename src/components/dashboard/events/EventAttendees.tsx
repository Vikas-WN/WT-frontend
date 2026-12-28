"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useState } from "react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PagedList } from "@/components/dashboard/ui/PagedList";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { Button } from "@/components/ui/button";
import { EVENT_COPY as COPY, RSVP_OPTIONS } from "@/constants/events";
import { useEventAttendees } from "@/hooks/events/useEvents";

const PENDING = "PENDING";

/** For the organiser: everyone invited, by their answer. */
export function EventAttendees({ eventId }: { eventId: number }) {
  const query = useEventAttendees(eventId);
  // Which answer is showing.
  const [group, setGroup] = useState<string>(RSVP_OPTIONS[0].value);
  const people = query.data?.attendees ?? [];
  const inGroup = (key: string) => people.filter((person) => (person.response ?? PENDING) === key);
  const groups = [...RSVP_OPTIONS, { value: PENDING, label: COPY.noReply }].map(({ value, label }) => ({ value, label: `${label} (${inGroup(value).length})` }));

  return (
    <section className="mt-6 border-t border-wt-border pt-4">
      <h3 className="mb-3 text-sm font-semibold text-wt-text">{COPY.whoIsComing}</h3>
      {query.isLoading ? (
        <FormFieldsSkeleton rows={3} />
      ) : query.isError ? (
        <EmptyState variant="inline" title={COPY.attendeesFailed} action={<Button variant="outline" size="sm" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
      ) : (
        <>
          <SegmentedTabs label={COPY.whoIsComing} value={group} onChange={setGroup} options={groups} />
          <div className="mt-3">
            <PagedList
              key={group}
              items={inGroup(group)}
              idPrefix="event-people"
              empty={<p className="text-sm text-wt-text-muted">{COPY.nobodyHere}</p>}
              matches={(person, needle) => `${person.name} ${person.email}`.toLowerCase().includes(needle)}
              wrap={(rows) => <ul className="divide-y divide-wt-border">{rows}</ul>}
              renderItem={(person) => (
                <li key={person.email} className="py-2 text-sm">
                  <WithFace name={person.name} who={personKey({ email: person.email })}><span className="block truncate text-wt-text">{person.name}</span>
                  <span className="block truncate text-xs text-wt-text-muted">{[person.email, person.department].filter(Boolean).join(" · ")}</span></WithFace>
                </li>
              )}
            />
          </div>
        </>
      )}
    </section>
  );
}
