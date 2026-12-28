import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { AddToCalendarMenu } from "@/components/dashboard/calendar/AddToCalendarMenu";
import { EventAttendees } from "@/components/dashboard/events/EventAttendees";
import { EventBadges, eventTypeLabel } from "@/components/dashboard/events/EventBadges";
import type { EventActions } from "@/components/dashboard/events/EventRows";
import { RsvpButtons } from "@/components/dashboard/events/RsvpButtons";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { EVENT_COPY as COPY } from "@/constants/events";
import type { AppEvent } from "@/types/event";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatEventRange } from "@/utils/eventTime";

/** Everything about one event, my answer first; organisers also see who is coming. */
export function EventPanel({ event, organising, onClose, busy, onRsvp, onCancel }: EventActions & { event: AppEvent; organising: boolean; onClose: () => void }) {
  return (
    <SidePanel
      open
      width="lg"
      title={event.title}
      description={formatEventRange(event.start_time, event.end_time)}
      onClose={onClose}
      footer={organising ? <Button variant="outline" disabled={busy} onClick={() => onCancel(event)}>{event.is_cancelled ? COPY.restoreEvent : COPY.cancelEvent}</Button> : undefined}
    >
      <EventBadges event={event} />
      {event.invited && !event.is_cancelled ? (
        <div className="mb-5 border-b border-wt-border pb-4">
          <p className="mb-2 text-sm font-medium text-wt-text">{COPY.yourAnswer}</p>
          <RsvpButtons event={event} busy={busy} onChange={onRsvp} className="flex max-w-sm" />
          {event.rsvp_open && event.rsvp_deadline ? <p className="mt-2 text-xs text-wt-text-muted">{COPY.replyBy(formatApiDateDisplay(event.rsvp_deadline))}</p> : null}
        </div>
      ) : null}
      <DetailList
        items={[
          { label: COPY.where, value: event.location },
          { label: COPY.typeLabel, value: eventTypeLabel(event) },
          { label: COPY.organiser, value: <WithFace name={event.created_by.name} who={personKey({ email: event.created_by.email })} size="xs">{event.created_by.name}</WithFace> },
          { label: COPY.whoIsComing, value: COPY.going(event.counts.going, event.counts.maybe) },
          ...(event.spots_left != null ? [{ label: COPY.spots, value: COPY.spotsOf(event.spots_left, event.capacity) }] : []),
        ]}
      />
      {event.description ? <p className="mt-5 whitespace-pre-wrap break-words text-base leading-relaxed text-wt-text">{event.description}</p> : null}
      {event.is_cancelled ? null : <div className="mt-4 -ml-2"><AddToCalendarMenu event={event} /></div>}
      {event.can_manage ? <EventAttendees eventId={event.id} /> : null}
    </SidePanel>
  );
}
