import { CalendarX, MoreHorizontal, RotateCcw } from "lucide-react";

import { EventBadges, eventTypeLabel } from "@/components/dashboard/events/EventBadges";
import { RsvpButtons } from "@/components/dashboard/events/RsvpButtons";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { EVENT_COPY as COPY } from "@/constants/events";
import { cn } from "@/lib/utils";
import type { AppEvent, RsvpChoice } from "@/types/event";
import { eventDateParts, formatEventRange } from "@/utils/eventTime";

export interface EventActions {
  busy: boolean;
  onRsvp: (id: number, response: RsvpChoice) => void;
  onCancel: (event: AppEvent) => void;
}

function EventRow({ event, organising, onOpen, busy, onRsvp, onCancel }: EventActions & { event: AppEvent; organising: boolean; onOpen: (event: AppEvent) => void }) {
  const date = eventDateParts(event.start_time);
  const { counts } = event;
  return (
    <li onClick={() => onOpen(event)} className="flex cursor-pointer gap-4 px-4 py-3 text-sm hover:bg-wt-surface-2">
      <div aria-hidden className="w-9 shrink-0 text-center">
        <span className="block text-lg font-semibold leading-tight tabular-nums text-wt-text">{date.day}</span>
        <span className="block text-xs text-wt-text-muted">{date.month}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-56 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <button type="button" className={cn("min-h-6 text-left font-medium hover:underline", event.is_cancelled ? "text-wt-text-muted line-through" : "text-wt-text")}>{event.title}</button>
            <EventBadges event={event} />
          </div>
          <p className="text-wt-text-muted">{[formatEventRange(event.start_time, event.end_time), event.location].filter(Boolean).join(" · ")}</p>
          <p className="text-xs text-wt-text-muted">
            {[eventTypeLabel(event), organising ? COPY.replied(counts.going + counts.maybe + counts.not_going, event.invited_count) : null, COPY.going(counts.going, counts.maybe)].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex items-center gap-2" onClick={(click) => click.stopPropagation()}>
          {event.invited && !event.is_cancelled ? <RsvpButtons event={event} busy={busy} onChange={onRsvp} /> : null}
          {organising ? (
            <Menu>
              <MenuTrigger render={<Button variant="ghost" size="icon-sm" disabled={busy} aria-label={COPY.more(event.title)} />}><MoreHorizontal aria-hidden /></MenuTrigger>
              <MenuContent>
                <MenuItem danger={!event.is_cancelled} onClick={() => onCancel(event)}>{event.is_cancelled ? <RotateCcw aria-hidden /> : <CalendarX aria-hidden />}{event.is_cancelled ? COPY.restoreEvent : COPY.cancelEvent}</MenuItem>
              </MenuContent>
            </Menu>
          ) : null}
        </div>
      </div>
    </li>
  );
}

/** One line per event: the day, what and where, and my answer beside it. */
export function EventRows({ items, ...rest }: EventActions & { items: AppEvent[]; organising: boolean; onOpen: (event: AppEvent) => void }) {
  return <ul className="wt-flush divide-y divide-wt-border">{items.map((event) => <EventRow key={event.id} event={event} {...rest} />)}</ul>;
}
