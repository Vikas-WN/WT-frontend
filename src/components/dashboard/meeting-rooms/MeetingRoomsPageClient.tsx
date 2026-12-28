"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { DayScheduleView } from "@/components/dashboard/meeting-rooms/DayScheduleView";
import { ManageRooms } from "@/components/dashboard/meeting-rooms/ManageRooms";
import { MyBookings } from "@/components/dashboard/meeting-rooms/MyBookings";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { Button } from "@/components/ui/button";
import { MANAGE_ROOMS_COPY, MEETING_ROOM_COPY as COPY, ROOM_ADMIN_ROLES } from "@/constants/meetingRooms";
import { useAuth } from "@/context/AuthContext";
import { useDaySchedule } from "@/hooks/meeting-rooms/useDaySchedule";
import { addDays, sameDay, startOfDay } from "@/utils/meetingRoomSchedule";

function DaySwitcher({ day, today, onChange }: { day: Date; today: Date; onChange: (day: Date) => void }) {
  const label = day.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="icon" onClick={() => onChange(addDays(day, -1))} aria-label={COPY.previousDay}><ChevronLeft aria-hidden /></Button>
      <Button variant="outline" className="min-w-36 tabular-nums" title={COPY.toToday} onClick={() => onChange(today)}>{sameDay(day, today) ? COPY.today(label) : label}</Button>
      <Button variant="outline" size="icon" onClick={() => onChange(addDays(day, 1))} aria-label={COPY.nextDay}><ChevronRight aria-hidden /></Button>
    </div>
  );
}

function BookRooms({ manageAction }: { manageAction: React.ReactNode }) {
  const today = useMemo(() => startOfDay(new Date()), []);
  // The day on screen.
  const [day, setDay] = useState<Date>(today);
  const schedule = useDaySchedule(day);
  const { free } = schedule;
  return (
    <DashboardPageShell>
      <PageHero
        raw
        title={COPY.title}
        description={COPY.description}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <DaySwitcher day={day} today={today} onChange={setDay} />
            {manageAction}
            <Button variant="brand" disabled={!free || schedule.loading || schedule.failed} onClick={() => { if (free) schedule.book(free.room, free.slot); }}><Plus aria-hidden /> {COPY.book}</Button>
          </div>
        }
      />
      <DayScheduleView schedule={schedule} />
      <MyBookings />
    </DashboardPageShell>
  );
}

export function MeetingRoomsPageClient() {
  const { user } = useAuth();
  const isRoomAdmin = ROOM_ADMIN_ROLES.some((role) => (user?.roles ?? []).includes(role));
  // Room managers can switch between booking and the list of rooms.
  const [managing, setManaging] = useState(false);
  const [adding, setAdding] = useState(false);

  if (!managing || !isRoomAdmin) {
    return <BookRooms manageAction={isRoomAdmin ? <Button variant="outline" onClick={() => setManaging(true)}>{COPY.manage}</Button> : null} />;
  }
  return (
    <DashboardPageShell>
      <ManageRooms
        adding={adding}
        onFormClosed={() => setAdding(false)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setManaging(false)}>{COPY.back}</Button>
            <Button variant="brand" onClick={() => setAdding(true)}><Plus aria-hidden /> {MANAGE_ROOMS_COPY.add}</Button>
          </div>
        }
      />
    </DashboardPageShell>
  );
}
