import { TIMELINE_COPY as COPY } from "@/constants/meetingRooms";
import { LINE_MS, SLOT_MS, type DaySchedule } from "@/hooks/meeting-rooms/useDaySchedule";
import { cn } from "@/lib/utils";
import type { MeetingRoom } from "@/types/meetingRoom";
import { bookableStart, formatClock, timelineSpan, type DayBooking } from "@/utils/meetingRoomSchedule";

const range = (item: DayBooking) => `${formatClock(item.start)} – ${formatClock(item.end)}`;

function BookingBlock({ item, room, schedule }: { item: DayBooking; room: MeetingRoom; schedule: DaySchedule }) {
  const span = timelineSpan(item, schedule.lineStart, LINE_MS);
  if (!span) return null;
  const { booking } = item;
  const mine = schedule.isMine(booking);
  const past = item.end.getTime() <= schedule.now.getTime();
  const text = COPY.bookedBy(booking.title, booking.booked_by.name, range(item));
  const className = cn(
    "absolute inset-y-1 overflow-hidden rounded-sm border-l-2 px-1.5 text-left text-xs leading-tight",
    mine ? "border-wt-brand bg-wt-brand-soft text-wt-text" : "border-wt-border-md bg-wt-surface-3 text-wt-text",
    past && "text-wt-text-muted",
  );
  const style = { left: `calc(${span.left}% + 1px)`, width: `calc(${span.width}% - 2px)` };
  const body = (
    <>
      <span className="block truncate font-medium">{booking.title}</span>
      <span className="block truncate text-wt-text-muted">{mine ? COPY.you : booking.booked_by.name}</span>
    </>
  );
  return schedule.canEdit(item) ? (
    <button type="button" title={text} aria-label={COPY.editBooking(booking.title, room.name, range(item))} onClick={() => schedule.edit(booking)} className={cn(className, "cursor-pointer hover:underline focus-visible:z-10")} style={style}>{body}</button>
  ) : (
    <div role="img" title={text} aria-label={text} className={className} style={style}>{body}</div>
  );
}

/** One room's day: free half hours are buttons, each booking is one block with its title. */
export function TimelineTrack({ room, schedule }: { room: MeetingRoom; schedule: DaySchedule }) {
  const items = schedule.byRoom.get(room.id) ?? [];
  return (
    <div className="relative h-12">
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${schedule.slots.length}, minmax(0, 1fr))` }}>
        {schedule.slots.map((start, index) => {
          const taken = items.some((b) => b.start.getTime() < start + SLOT_MS && b.end.getTime() > start);
          const from = bookableStart(start, SLOT_MS, schedule.now);
          const cell = cn("border-l", index % 2 === 0 ? "border-wt-border" : "border-transparent");
          if (taken || !from) return <span key={start} aria-hidden className={cn(cell, !from && "bg-wt-surface-2")} />;
          const time = formatClock(from);
          return <button key={start} type="button" title={time} aria-label={COPY.bookAt(room.name, time)} onClick={() => schedule.book(room, from)} className={cn(cell, "cursor-pointer hover:bg-wt-brand-soft focus-visible:z-10")} />;
        })}
      </div>
      {items.map((item) => <BookingBlock key={item.booking.id} item={item} room={room} schedule={schedule} />)}
    </div>
  );
}
