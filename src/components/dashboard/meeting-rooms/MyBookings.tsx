"use client";

import { useState } from "react";
import { Repeat } from "lucide-react";

import { BookingPanel } from "@/components/dashboard/meeting-rooms/BookingPanel";
import { CancelBookingDialog } from "@/components/dashboard/meeting-rooms/CancelBookingDialog";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { MEETING_ROOM_COPY, MEETING_ROOM_REPEAT_COPY, MY_BOOKINGS_COPY as COPY } from "@/constants/meetingRooms";
import { useCancelMeetingRoomBooking, useMeetingRoomsList, useMyMeetingRoomBookings } from "@/hooks/meeting-rooms/useMeetingRooms";
import type { MeetingRoom, MeetingRoomBooking } from "@/types/meetingRoom";
import { formatClock, parseBookingTime } from "@/utils/meetingRoomSchedule";

const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

/** A booking in a room that was deactivated since still carries the room's name. */
function roomOf(booking: MeetingRoomBooking, rooms: MeetingRoom[]): MeetingRoom {
  return rooms.find((room) => room.id === booking.room_id) ?? {
    id: booking.room_id, name: booking.room_name, location: null, capacity: null, amenities: null, is_active: true,
    created_at: booking.created_at, updated_at: booking.created_at,
  };
}

function BookingRow({ booking, busy, onEdit, onCancel }: { booking: MeetingRoomBooking; busy: boolean; onEdit: () => void; onCancel: () => void }) {
  const start = parseBookingTime(booking.start_time);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
      <span className="w-24 shrink-0 text-wt-text-muted">{dayFormat.format(start)}</span>
      <span className="w-40 shrink-0 tabular-nums text-wt-text">{formatClock(start)} – {formatClock(parseBookingTime(booking.end_time))}</span>
      <span className="min-w-40 flex-1 truncate" title={booking.title}>
        <span className="font-medium text-wt-text">{booking.title}</span>
        <span className="text-wt-text-muted"> · {booking.room_name}</span>
        {booking.series_id ? <span className="ml-2 inline-flex items-center gap-1 text-xs text-wt-text-muted"><Repeat className="size-3" aria-hidden />{MEETING_ROOM_REPEAT_COPY.repeatBadge}</span> : null}
      </span>
      <span className="-ml-2 flex sm:ml-0">
        <Button variant="ghost" size="sm" aria-label={COPY.editBooking(booking.title)} onClick={onEdit}>{COPY.edit}</Button>
        <Button variant="ghost" size="sm" aria-label={COPY.cancelBooking(booking.title)} onClick={onCancel} disabled={busy}>{COPY.cancel}</Button>
      </span>
    </li>
  );
}

export function MyBookings() {
  const mine = useMyMeetingRoomBookings(true);
  const rooms = useMeetingRoomsList();
  const cancelBooking = useCancelMeetingRoomBooking();
  // Which booking is being changed or cancelled.
  const [editing, setEditing] = useState<MeetingRoomBooking | null>(null);
  const [cancelling, setCancelling] = useState<MeetingRoomBooking | null>(null);
  const bookings = mine.data ?? [];

  return (
    <section aria-labelledby="my-bookings-title">
      <h2 id="my-bookings-title" className="mb-2 text-base font-semibold text-wt-text">{COPY.title}</h2>
      {mine.isLoading ? (
        <TableRowsSkeleton rows={2} columns={3} />
      ) : mine.isError ? (
        <EmptyState variant="inline" title={COPY.loadFailed} action={<Button variant="outline" size="sm" onClick={() => void mine.refetch()}>{MEETING_ROOM_COPY.retry}</Button>} />
      ) : bookings.length === 0 ? (
        <p className="text-sm text-wt-text-muted">{COPY.empty}</p>
      ) : (
        <ul className="divide-y divide-wt-border overflow-hidden rounded-lg border border-wt-border bg-wt-surface-1">
          {bookings.map((booking) => <BookingRow key={booking.id} booking={booking} busy={cancelBooking.isPending} onEdit={() => setEditing(booking)} onCancel={() => setCancelling(booking)} />)}
        </ul>
      )}
      {editing ? <BookingPanel room={roomOf(editing, rooms.data ?? [])} booking={editing} onClose={() => setEditing(null)} /> : null}
      <CancelBookingDialog
        booking={cancelling}
        loading={cancelBooking.isPending}
        onClose={() => setCancelling(null)}
        onConfirm={(scope) => {
          if (cancelling) cancelBooking.mutate({ id: cancelling.id, scope }, { onSuccess: () => setCancelling(null) });
        }}
      />
    </section>
  );
}
