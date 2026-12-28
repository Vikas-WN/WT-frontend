"use client";

import { useSearchParams } from "next/navigation";
import { CalendarSync, Plus } from "lucide-react";

import { SentListPage } from "@/components/audience/SentListPage";
import { CalendarSyncDialog } from "@/components/dashboard/calendar/CalendarSyncDialog";
import { EventComposerDialog } from "@/components/dashboard/events/EventComposerDialog";
import { EventPanel } from "@/components/dashboard/events/EventPanel";
import { EventRows } from "@/components/dashboard/events/EventRows";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { CALENDAR_COPY } from "@/constants/calendar";
import { EVENT_COPY as COPY, EVENT_TYPE_OPTIONS } from "@/constants/events";
import { useEventsPage } from "@/hooks/events/useEventsPage";

const TYPES = { label: COPY.typeLabel, options: [{ value: "", label: COPY.allTypes }, ...EVENT_TYPE_OPTIONS.map(({ value, label }) => ({ value, label }))] };

function EventsView({ linkedId }: { linkedId: number | null }) {
  const view = useEventsPage(linkedId);
  const closeDialog = () => view.setDialog(null);
  return (
    <>
      <SentListPage
        id="events"
        title={COPY.pageTitle}
        description={COPY.pageDescription}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => view.setDialog("sync")}><CalendarSync aria-hidden /> {CALENDAR_COPY.syncButton}</Button>
            {view.canCreate ? <Button variant="brand" onClick={() => view.setDialog("new")}><Plus aria-hidden /> {COPY.create}</Button> : null}
          </div>
        }
        tabs={view.tabs}
        tab={view.tab}
        onTab={view.setTab}
        filters={view.filters}
        searchLabel={COPY.searchPlaceholder}
        categories={TYPES}
        onClear={view.filters.clear}
        query={view.query}
        count={COPY.count}
        empty={view.empty}
        notice={view.linkGone ? <EmptyState variant="inline" title={COPY.linkGone} /> : null}
      >
        <EventRows items={view.items} organising={view.organising} onOpen={view.read} {...view.actions} />
      </SentListPage>
      {view.reading ? <EventPanel event={view.reading} organising={view.organising} onClose={view.closeReading} {...view.actions} /> : null}
      {view.dialog === "sync" ? <CalendarSyncDialog onClose={closeDialog} /> : null}
      {view.dialog === "new" ? <EventComposerDialog onClose={closeDialog} /> : null}
    </>
  );
}

export function EventsPageClient() {
  const linkedId = Number(useSearchParams().get("eventId")) || null;
  // A new link starts a fresh view, so it opens its own event.
  return <EventsView key={linkedId ?? "all"} linkedId={linkedId} />;
}
