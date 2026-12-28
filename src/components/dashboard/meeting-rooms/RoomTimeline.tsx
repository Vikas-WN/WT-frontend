import { TimelineTrack } from "@/components/dashboard/meeting-rooms/TimelineTrack";
import { TIMELINE_COPY as COPY, TIMELINE_END_HOUR, TIMELINE_START_HOUR } from "@/constants/meetingRooms";
import { LINE_MS, type DaySchedule } from "@/hooks/meeting-rooms/useDaySchedule";
import { cn } from "@/lib/utils";
import { formatClock, roomStatus, type RoomStatusKind } from "@/utils/meetingRoomSchedule";

const HOURS = Array.from({ length: TIMELINE_END_HOUR - TIMELINE_START_HOUR }, (_, i) => TIMELINE_START_HOUR + i);
const COLUMNS = "grid grid-cols-[12rem_minmax(0,1fr)]";

export const ROOM_STATUS_CLASS: Record<RoomStatusKind, string> = {
  free: "text-wt-success",
  "in-use": "text-wt-warning",
  "busy-day": "text-wt-text-muted",
  past: "text-wt-text-muted",
};

const hourLabel = (hour: number) => `${hour % 12 === 0 ? 12 : hour % 12} ${hour >= 12 ? "pm" : "am"}`;

function Legend({ schedule }: { schedule: DaySchedule }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-wt-border px-4 py-2 text-xs text-wt-text-muted">
      <ul aria-label={COPY.legend} className="flex flex-wrap gap-x-4">
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-sm border border-wt-border-md" />{COPY.legendFree}</li>
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-sm border-l-2 border-wt-border-md bg-wt-surface-3" />{COPY.legendBooked}</li>
        <li className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-sm border-l-2 border-wt-brand bg-wt-brand-soft" />{COPY.legendMine}</li>
      </ul>
      <p className="ml-auto">{schedule.free ? COPY.earliest(schedule.free.room.name, formatClock(schedule.free.slot)) : COPY.noneFree}</p>
    </div>
  );
}

/** Rooms down the side, the day across. The line is now. */
export function RoomTimeline({ schedule }: { schedule: DaySchedule }) {
  const passed = (schedule.now.getTime() - schedule.lineStart) / LINE_MS;
  return (
    <section aria-label={COPY.label} className="overflow-hidden rounded-lg border border-wt-border bg-wt-surface-1">
      <div className="overflow-x-auto">
        <div className="min-w-[860px]">
          <div className={cn(COLUMNS, "border-b border-wt-border text-xs text-wt-text-muted")}>
            <span aria-hidden />
            <div aria-hidden className="grid py-1.5" style={{ gridTemplateColumns: `repeat(${HOURS.length}, minmax(0, 1fr))` }}>
              {HOURS.map((hour) => <span key={hour} className="pl-1 tabular-nums">{hourLabel(hour)}</span>)}
            </div>
          </div>
          <div className="relative">
            <ul className="divide-y divide-wt-border">
              {schedule.rooms.map((room) => {
                const status = roomStatus(schedule.byRoom.get(room.id) ?? [], schedule.day, schedule.now);
                return (
                  <li key={room.id} className={COLUMNS}>
                    <div className="flex min-w-0 flex-col justify-center px-4 text-sm">
                      <p className="truncate font-medium text-wt-text" title={[room.location, room.amenities].filter(Boolean).join(" · ") || undefined}>
                        {room.name}{room.capacity ? <span className="font-normal text-wt-text-muted"> · {COPY.seats(room.capacity)}</span> : null}
                      </p>
                      <p className={cn("truncate text-xs", ROOM_STATUS_CLASS[status.kind])}>{status.label}</p>
                    </div>
                    <TimelineTrack room={room} schedule={schedule} />
                  </li>
                );
              })}
            </ul>
            {passed > 0 && passed < 1 ? (
              <div aria-hidden className="pointer-events-none absolute inset-y-0 left-48 right-0"><span className="absolute inset-y-0 w-px bg-wt-danger-solid" style={{ left: `${passed * 100}%` }} /></div>
            ) : null}
          </div>
        </div>
      </div>
      <Legend schedule={schedule} />
    </section>
  );
}
