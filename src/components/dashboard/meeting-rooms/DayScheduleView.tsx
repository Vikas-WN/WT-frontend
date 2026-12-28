"use client";

import { BookingPanel } from "@/components/dashboard/meeting-rooms/BookingPanel";
import { RoomDayList } from "@/components/dashboard/meeting-rooms/RoomDayList";
import { RoomTimeline } from "@/components/dashboard/meeting-rooms/RoomTimeline";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { MEETING_ROOM_COPY as COPY } from "@/constants/meetingRooms";
import { SLOT_MS, type DaySchedule } from "@/hooks/meeting-rooms/useDaySchedule";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import { formatApiDate } from "@/utils/apiDate";

const timeInput = (date: Date) => `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
const PANE = "rounded-lg border border-wt-border bg-wt-surface-1";

/** The day itself, and the booking panel beside it. */
export function DayScheduleView({ schedule }: { schedule: DaySchedule }) {
  const compact = useCompactViewport();
  const { booking, editing, editingRoom } = schedule;
  return (
    <>
      {schedule.failed ? (
        <div className={PANE}><EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button variant="outline" onClick={schedule.retry}>{COPY.retry}</Button>} /></div>
      ) : schedule.loading ? (
        <div className={PANE}><TableRowsSkeleton rows={5} columns={6} /></div>
      ) : schedule.rooms.length === 0 ? (
        <div className={PANE}><EmptyState title={COPY.noRooms} description={COPY.noRoomsHint} /></div>
      ) : compact ? (
        <RoomDayList schedule={schedule} />
      ) : (
        <RoomTimeline schedule={schedule} />
      )}
      {editing && editingRoom ? <BookingPanel room={editingRoom} booking={editing} onClose={schedule.closePanel} /> : null}
      {booking ? (
        <BookingPanel
          room={booking.room}
          defaults={{ date: formatApiDate(schedule.day), start: timeInput(booking.slot), end: timeInput(new Date(booking.slot.getTime() + SLOT_MS)) }}
          onClose={schedule.closePanel}
        />
      ) : null}
    </>
  );
}
