import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { EVENT_COPY as COPY, EVENT_TYPE_OPTIONS } from "@/constants/events";
import type { AppEvent } from "@/types/event";

export const eventTypeLabel = (event: AppEvent) => (EVENT_TYPE_OPTIONS.find((option) => option.value === event.event_type) ?? EVENT_TYPE_OPTIONS[EVENT_TYPE_OPTIONS.length - 1]).label;

/** Only what changes the plan: cancelled, replies closed, full. */
export function EventBadges({ event }: { event: AppEvent }) {
  if (event.is_cancelled) return <WtStatusBadge tone="danger">{COPY.cancelled}</WtStatusBadge>;
  if (!event.rsvp_open) return <WtStatusBadge>{COPY.rsvpClosed}</WtStatusBadge>;
  if (event.spots_left === 0 && event.my_response !== "GOING") return <WtStatusBadge tone="warning">{COPY.full}</WtStatusBadge>;
  return null;
}
