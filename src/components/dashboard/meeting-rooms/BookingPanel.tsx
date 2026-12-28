"use client";

import { RepeatFields } from "@/components/dashboard/meeting-rooms/RepeatFields";
import { DatePickerField, InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { Button } from "@/components/ui/button";
import { RequiredHint } from "@/components/ui/required-mark";
import { BOOKING_FORM_COPY as COPY, TIMELINE_COPY } from "@/constants/meetingRooms";
import { useBookingForm, type BookingDefaults } from "@/hooks/meeting-rooms/useBookingForm";
import type { MeetingRoom, MeetingRoomBooking } from "@/types/meetingRoom";
import { formatApiDate } from "@/utils/apiDate";

/** Books a room beside the timeline, or changes a booking when one is given. */
export function BookingPanel({ room, booking, defaults, onClose }: {
  room: MeetingRoom;
  booking?: MeetingRoomBooking;
  defaults?: BookingDefaults;
  onClose: () => void;
}) {
  const form = useBookingForm(room, booking, defaults, onClose);
  const place = [room.location, room.capacity ? TIMELINE_COPY.seats(room.capacity) : null].filter(Boolean).join(" · ");
  return (
    <SidePanel
      open
      title={booking ? COPY.editTitle(room.name) : COPY.bookTitle(room.name)}
      description={place || undefined}
      onClose={() => { if (!form.saving) onClose(); }}
      footer={
        <>
          <Button variant="brand" onClick={form.submit} disabled={!form.canSubmit || form.saving}>{form.saving ? form.savingLabel : form.submitLabel}</Button>
          <Button variant="outline" onClick={onClose} disabled={form.saving}>{COPY.cancel}</Button>
          <RequiredHint className="ml-auto" />
        </>
      }
    >
      <div className="space-y-4">
        <InputField label={COPY.meetingTitle} value={form.title} onChange={form.setTitle} required placeholder={COPY.titleExample} />
        <DatePickerField label={COPY.date} value={form.date} onChange={form.setDate} min={formatApiDate(new Date())} required />
        <div className="grid grid-cols-2 gap-3">
          <InputField label={COPY.start} value={form.startTime} onChange={form.setStartTime} type="time" required />
          <InputField label={COPY.end} value={form.endTime} onChange={form.setEndTime} type="time" required error={form.error} />
        </div>
        {booking ? null : <RepeatFields form={form.repeat} minDate={form.date} />}
        <InputField label={COPY.attendees} value={form.attendees} onChange={form.setAttendees} placeholder={COPY.attendeesHint} />
        <TextAreaField label={COPY.notes} value={form.notes} onChange={form.setNotes} rows={3} />
      </div>
    </SidePanel>
  );
}
