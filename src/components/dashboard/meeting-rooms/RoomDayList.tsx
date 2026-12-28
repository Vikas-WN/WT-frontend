import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { ROOM_STATUS_CLASS } from "@/components/dashboard/meeting-rooms/RoomTimeline";
import { Button } from "@/components/ui/button";
import { TIMELINE_COPY as COPY } from "@/constants/meetingRooms";
import type { DaySchedule } from "@/hooks/meeting-rooms/useDaySchedule";
import { cn } from "@/lib/utils";
import type { MeetingRoom } from "@/types/meetingRoom";
import { formatClock, nextFreeSlot, roomStatus, startOfDay, type DayBooking } from "@/utils/meetingRoomSchedule";

function BookingLine({ item, room, schedule }: { item: DayBooking; room: MeetingRoom; schedule: DaySchedule }) {
  const { booking } = item;
  const time = `${formatClock(item.start)} – ${formatClock(item.end)}`;
  return (
    <li className="flex items-baseline gap-3 py-1">
      <span className="w-36 shrink-0 tabular-nums text-wt-text-muted">{time}</span>
      <span className="min-w-0 flex-1 truncate">
        {schedule.canEdit(item) ? (
          <button type="button" aria-label={COPY.editBooking(booking.title, room.name, time)} onClick={() => schedule.edit(booking)} className="min-h-6 max-w-full truncate font-medium text-wt-brand">{booking.title}</button>
        ) : (
          <span className="text-wt-text">{booking.title}</span>
        )}
        <PersonFace name={booking.booked_by.name} who={personKey({ email: booking.booked_by.email })} size="xs" className="mr-1.5 ml-2 inline-block align-middle" />
        <span className="text-wt-text-muted">{schedule.isMine(booking) ? COPY.you : booking.booked_by.name}</span>
      </span>
    </li>
  );
}

/** The same day on a phone: per room what is booked, and a button for its next free time. */
export function RoomDayList({ schedule }: { schedule: DaySchedule }) {
  const past = schedule.day.getTime() < startOfDay(schedule.now).getTime();
  return (
    <ul aria-label={COPY.label} className="divide-y divide-wt-border overflow-hidden rounded-lg border border-wt-border bg-wt-surface-1">
      {schedule.rooms.map((room) => {
        const items = schedule.byRoom.get(room.id) ?? [];
        const status = roomStatus(items, schedule.day, schedule.now);
        const slot = past ? null : nextFreeSlot(items, schedule.day, schedule.now);
        return (
          <li key={room.id} className="px-4 py-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-wt-text">{room.name}{room.capacity ? <span className="font-normal text-wt-text-muted"> · {COPY.seats(room.capacity)}</span> : null}</p>
                <p className={cn("truncate text-xs", ROOM_STATUS_CLASS[status.kind])}>{status.label}</p>
              </div>
              {slot ? <Button variant="outline" size="sm" aria-label={COPY.bookAt(room.name, formatClock(slot))} onClick={() => schedule.book(room, slot)}>{COPY.bookNext(formatClock(slot))}</Button> : null}
            </div>
            {items.length > 0 ? <ul className="mt-1.5 text-xs">{items.map((item) => <BookingLine key={item.booking.id} item={item} room={room} schedule={schedule} />)}</ul> : null}
          </li>
        );
      })}
    </ul>
  );
}
