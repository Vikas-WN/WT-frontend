"use client";

import { useMemo } from "react";

import { HOME_COMING_UP_COPY as COPY, HOME_COMING_UP_DAYS } from "@/constants/homeInsights";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeDayOff } from "@/hooks/dashboard/useHomeCards";
import { useHomeLeaveSummary } from "@/hooks/dashboard/useHomeLeaveSummary";
import type { HomeUpdate } from "@/hooks/dashboard/useHomeUpdates";
import { useMyMeetingRoomBookings } from "@/hooks/meeting-rooms/useMeetingRooms";
import { formatUserRequestTypeLabel } from "@/utils/actionToast";
import { formatClock, parseApiDateTime } from "@/utils/eventTime";
import { comingUp, type ComingUpItem } from "@/utils/home/comingUp";
import { formatShortRange } from "@/utils/shortDateRange";

const NOT_GOING = "NOT_GOING";
const CONFIRMED = "CONFIRMED";
const APPROVED = "APPROVED";

/** My next two weeks: rooms I booked, events, holidays and my leave. */
export function useHomeComingUp({ today, updates, holidays }: { today: Date; updates: readonly HomeUpdate[]; holidays: readonly HomeDayOff[] }) {
  const rooms = useMyMeetingRoomBookings(true);
  const { items: leave } = useHomeLeaveSummary();

  const items = useMemo(() => {
    const all: ComingUpItem[] = [];
    const timed = (item: Omit<ComingUpItem, "start" | "end" | "allDay" | "detail">, from: string, to: string, where: string) => {
      const start = parseApiDateTime(from);
      const end = parseApiDateTime(to);
      if (start && end) all.push({ ...item, start, end, allDay: false, detail: [`${formatClock(start)} – ${formatClock(end)}`, where].filter(Boolean).join(" · ") });
    };
    for (const booking of rooms.data ?? []) {
      if (booking.status === CONFIRMED) timed({ key: `room-${booking.id}`, kind: "room", title: booking.title, href: DASHBOARD_ROUTES["meeting-rooms"] }, booking.start_time, booking.end_time, booking.room_name);
    }
    for (const update of updates) {
      if (update.kind !== "event" || update.event.my_response === NOT_GOING) continue;
      const { event } = update;
      timed({ key: `event-${event.id}`, kind: "event", title: event.title, href: `${DASHBOARD_ROUTES.events}?eventId=${event.id}` }, event.start_time, event.end_time, event.location ?? "");
    }
    for (const holiday of holidays) {
      all.push({ key: holiday.key, kind: "holiday", title: holiday.name, detail: holiday.optional ? COPY.optionalHoliday : COPY.holiday, start: holiday.date, end: holiday.date, allDay: true, href: DASHBOARD_ROUTES["annual-calendar"] });
    }
    for (const request of leave) {
      const dates = formatShortRange(request.start, request.end);
      all.push({ key: `leave-${request.id}`, kind: "leave", title: formatUserRequestTypeLabel(request.type), detail: request.status === APPROVED ? dates : `${dates} · ${COPY.waiting}`, start: request.start, end: request.end, allDay: true, href: `${DASHBOARD_ROUTES.leave}?tab=my` });
    }
    return comingUp(all, today, HOME_COMING_UP_DAYS);
  }, [rooms.data, updates, holidays, leave, today]);

  // Events, holidays and leave are worth showing while the room bookings load, and also when they don't.
  const some = items.length > 0;
  return { items, data: some ? items : rooms.data, isPending: rooms.isPending && !some, isError: rooms.isError && !some, isSuccess: rooms.isSuccess, refetch: rooms.refetch, roomsFailed: rooms.isError };
}
