"use client";

import { useState } from "react";

import { BOOKING_FORM_COPY as COPY } from "@/constants/meetingRooms";
import { useCreateMeetingRoomBooking, useUpdateMeetingRoomBooking } from "@/hooks/meeting-rooms/useMeetingRooms";
import { useRepeatForm } from "@/hooks/meeting-rooms/useRepeatForm";
import type { MeetingRoom, MeetingRoomBooking } from "@/types/meetingRoom";
import { formatApiDate, formatApiDateTime, fromApiDate } from "@/utils/apiDate";

function combineDateAndTime(dateApiValue: string, time: string): Date | null {
  if (!dateApiValue || !time) return null;
  const base = fromApiDate(dateApiValue);
  const [hours, minutes] = time.split(":").map((part) => Number(part));
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  const combined = new Date(base);
  combined.setHours(hours, minutes, 0, 0);
  return combined;
}

/** "dd/mm/yyyy HH:MM:SS" -> the date and "HH:MM" the form fields hold. */
function splitApiDateTime(value: string): { date: string; time: string } {
  const [date = "", time = ""] = value.trim().split(/\s+/);
  return { date, time: time.slice(0, 5) };
}

export interface BookingDefaults {
  /** dd/mm/yyyy: the day the person was looking at. */
  date: string;
  /** "HH:MM" */
  start: string;
  end: string;
}

/** The booking form: a new booking at the chosen time, or an existing one changed in place. */
export function useBookingForm(room: MeetingRoom, booking: MeetingRoomBooking | undefined, defaults: BookingDefaults | undefined, onClose: () => void) {
  const first = booking ? splitApiDateTime(booking.start_time) : null;
  // What is typed in the panel, kept until it closes.
  const [date, setDate] = useState(first?.date || defaults?.date || formatApiDate(new Date()));
  const [startTime, setStartTime] = useState(first?.time ?? defaults?.start ?? "");
  const [endTime, setEndTime] = useState(booking ? splitApiDateTime(booking.end_time).time : (defaults?.end ?? ""));
  const [title, setTitle] = useState(booking?.title ?? "");
  const [attendees, setAttendees] = useState(booking?.attendees ?? "");
  const [notes, setNotes] = useState(booking?.notes ?? "");
  const repeat = useRepeatForm(date);
  const createBooking = useCreateMeetingRoomBooking();
  const updateBooking = useUpdateMeetingRoomBooking();

  const start = combineDateAndTime(date, startTime);
  const end = combineDateAndTime(date, endTime);
  const error = start && end && end <= start ? COPY.endBeforeStart : null;
  // Editing changes one day; only a new booking can repeat.
  const canSubmit = Boolean(title.trim() && start && end && !error && (booking || repeat.valid));
  const days = repeat.preview?.ok ? repeat.preview.dates.length : 0;

  const submit = () => {
    if (!canSubmit || !start || !end) return;
    const when = { title: title.trim(), start_time: formatApiDateTime(start), end_time: formatApiDateTime(end) };
    if (booking) {
      // Attendees and notes are sent as null when emptied, so they are actually cleared.
      updateBooking.mutate({ id: booking.id, payload: { ...when, attendees: attendees.trim() || null, notes: notes.trim() || null } }, { onSuccess: onClose });
      return;
    }
    createBooking.mutate(
      { room_id: room.id, ...when, attendees: attendees.trim() || undefined, notes: notes.trim() || undefined, recurrence: repeat.recurrence },
      { onSuccess: onClose },
    );
  };

  return {
    date, setDate, startTime, setStartTime, endTime, setEndTime, title, setTitle, attendees, setAttendees, notes, setNotes,
    repeat, error, canSubmit, submit,
    saving: createBooking.isPending || updateBooking.isPending,
    submitLabel: booking ? COPY.save : days > 1 ? COPY.bookDays(days) : COPY.book,
    savingLabel: booking ? COPY.saving : COPY.booking,
  };
}
