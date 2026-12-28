"use client";

import { useMemo, useState } from "react";

import { ROOM_ADMIN_ROLES, TIMELINE_END_HOUR, TIMELINE_SLOT_MINUTES, TIMELINE_START_HOUR } from "@/constants/meetingRooms";
import { useAuth } from "@/context/AuthContext";
import { useAllMeetingRoomBookings, useMeetingRoomsList } from "@/hooks/meeting-rooms/useMeetingRooms";
import { useNow } from "@/hooks/useNow";
import type { MeetingRoom, MeetingRoomBooking } from "@/types/meetingRoom";
import { addDays, bookingsOnDay, earliestFreeSlot, HOUR_MS, startOfDay, type DayBooking } from "@/utils/meetingRoomSchedule";

export const SLOT_MS = TIMELINE_SLOT_MINUTES * 60_000;
export const LINE_MS = (TIMELINE_END_HOUR - TIMELINE_START_HOUR) * HOUR_MS;
const SLOT_COUNT = LINE_MS / SLOT_MS;

/** Every room's bookings on one day, and which of them this person may change. */
export function useDaySchedule(day: Date) {
  const { user } = useAuth();
  const now = useNow();
  const myEmail = (user?.email ?? "").toLowerCase();
  const isRoomAdmin = (user?.roles ?? []).some((role) => ROOM_ADMIN_ROLES.includes(role));
  // What the panel beside the timeline is for: a new booking at a clicked time, or an existing one.
  const [booking, setBooking] = useState<{ room: MeetingRoom; slot: Date } | null>(null);
  const [editing, setEditing] = useState<MeetingRoomBooking | null>(null);

  const roomsQ = useMeetingRoomsList();
  const dayStart = startOfDay(day);
  const bookingsQ = useAllMeetingRoomBookings(null, dayStart.toISOString(), addDays(dayStart, 1).toISOString());
  const rooms = useMemo(() => roomsQ.data ?? [], [roomsQ.data]);
  const bookings = bookingsQ.data;

  const byRoom = useMemo(() => {
    const map = new Map<number, DayBooking[]>();
    for (const room of rooms) map.set(room.id, bookingsOnDay((bookings ?? []).filter((b) => b.room_id === room.id), day));
    return map;
  }, [rooms, bookings, day]);

  const lineStart = dayStart.getTime() + TIMELINE_START_HOUR * HOUR_MS;
  const slots = useMemo(() => Array.from({ length: SLOT_COUNT }, (_, i) => lineStart + i * SLOT_MS), [lineStart]);
  const isMine = (b: MeetingRoomBooking) => myEmail !== "" && b.booked_by.email.toLowerCase() === myEmail;

  return {
    day,
    now,
    rooms,
    byRoom,
    slots,
    lineStart,
    isMine,
    canEdit: (item: DayBooking) => (isRoomAdmin || isMine(item.booking)) && item.end.getTime() > now.getTime(),
    free: earliestFreeSlot(rooms, byRoom, day, now),
    loading: roomsQ.isLoading || (rooms.length > 0 && bookingsQ.isLoading),
    failed: roomsQ.isError || (bookingsQ.isError && !bookings),
    retry: () => {
      void roomsQ.refetch();
      void bookingsQ.refetch();
    },
    booking,
    book: (room: MeetingRoom, slot: Date) => setBooking({ room, slot }),
    editing,
    editingRoom: editing ? rooms.find((r) => r.id === editing.room_id) : undefined,
    edit: setEditing,
    closePanel: () => {
      setBooking(null);
      setEditing(null);
    },
  };
}

export type DaySchedule = ReturnType<typeof useDaySchedule>;
