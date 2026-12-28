/**
 * A room's schedule changes the moment anyone books, edits or cancels, and the people looking at
 * it aren't told. So an open schedule re-reads itself every few seconds and whenever the window
 * regains focus — an edited time is on everyone's screen within roughly this long.
 */
export const MEETING_ROOM_REFRESH_MS = 8_000;
export const MEETING_ROOM_STALE_MS = 4_000;

/** Repeat-booking form copy and limits. The backend enforces the same maximum. */
export const MEETING_ROOM_MAX_REPEAT_BOOKINGS = 60;

export const MEETING_ROOM_REPEAT_OPTIONS = [
  { value: "NONE", label: "Does not repeat" },
  { value: "DAILY", label: "Every day" },
  { value: "WEEKDAYS", label: "Every weekday (Mon–Fri)" },
  { value: "WEEKLY", label: "Weekly on chosen days" },
] as const;

/** Monday-first, matching the backend's 0 = Monday … 6 = Sunday. */
export const MEETING_ROOM_WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const MEETING_ROOM_REPEAT_COPY = {
  repeatLabel: "Repeat",
  weekdaysLabel: "Repeat on",
  endsLabel: "Ends",
  endsOnDate: "On a date",
  endsAfterCount: "After a number of bookings",
  untilLabel: "Last day",
  countLabel: "Number of bookings",
  noDays: "No days match that pattern before the end date.",
  chooseWeekday: "Choose at least one weekday.",
  clashNote: "Days someone else has already booked are skipped, and you'll see which ones.",
  cancelTitle: "Cancel a repeating booking",
  cancelThis: "Just this day",
  cancelUpcoming: "This and all later days",
  cancelUpcomingHint: "Earlier days stay as they are.",
  keepIt: "Keep it",
  repeatBadge: "Repeats",
} as const;

/** How many skipped dates the booking toast names before saying "and N more". */
export const MEETING_ROOM_SKIPPED_PREVIEW_LIMIT = 5;

export const TIMELINE_START_HOUR = 8;
export const TIMELINE_END_HOUR = 20;
export const TIMELINE_SLOT_MINUTES = 30;

/** Who may register, change and deactivate rooms, and edit anyone's booking. The server checks this again. */
export const ROOM_ADMIN_ROLES = ["ROLE_OFFICE_ADMIN", "ROLE_HR", "ROLE_ADMIN"];

export const MEETING_ROOM_COPY = {
  title: "Meeting rooms",
  description: "Pick a free time to book a room.",
  manageDescription: "The rooms people can book.",
  previousDay: "Previous day",
  nextDay: "Next day",
  toToday: "Jump to today",
  today: (date: string) => `Today, ${date}`,
  book: "Book a room",
  manage: "Manage rooms",
  back: "Back to booking",
  retry: "Try again",
  loadFailed: "Couldn't load the rooms",
  loadFailedHint: "Try again before you book, so you don't pick a time that is taken.",
  noRooms: "No meeting rooms yet",
  noRoomsHint: "Someone who manages the office has to add a room first.",
} as const;

export const TIMELINE_COPY = {
  label: "Rooms and bookings",
  legend: "Legend",
  legendFree: "Free",
  legendBooked: "Booked",
  legendMine: "Your booking",
  seats: (n: number) => `${n} seats`,
  bookAt: (room: string, time: string) => `Book ${room} at ${time}`,
  bookNext: (time: string) => `Book ${time}`,
  editBooking: (title: string, room: string, time: string) => `Edit ${title}, ${room}, ${time}`,
  bookedBy: (title: string, name: string, time: string) => `${title}, ${time}, booked by ${name}`,
  you: "You",
  earliest: (room: string, time: string) => `Next free: ${time}, ${room}`,
  noneFree: "No bookable time is left on this day.",
} as const;

export const MY_BOOKINGS_COPY = {
  title: "My upcoming bookings",
  empty: "You have no upcoming bookings.",
  edit: "Edit",
  editBooking: (title: string) => `Edit ${title}`,
  cancel: "Cancel",
  cancelBooking: (title: string) => `Cancel ${title}`,
  loadFailed: "Couldn't load your bookings.",
} as const;

export const BOOKING_FORM_COPY = {
  bookTitle: (room: string) => `Book ${room}`,
  editTitle: (room: string) => `Edit booking in ${room}`,
  meetingTitle: "Meeting title",
  titleExample: "Sprint planning",
  date: "Date",
  start: "Start time",
  end: "End time",
  endBeforeStart: "End time must be after start time.",
  attendees: "Attendees",
  attendeesHint: "Names or emails, if you like",
  notes: "Notes",
  book: "Book room",
  bookDays: (n: number) => `Book ${n} days`,
  booking: "Booking…",
  save: "Save changes",
  saving: "Saving…",
  cancel: "Cancel",
} as const;

export const MANAGE_ROOMS_COPY = {
  add: "Add room",
  columns: { room: "Room", location: "Location", capacity: "Seats", status: "Status", actions: "Actions" },
  active: "Active",
  inactive: "Deactivated",
  edit: "Edit",
  editRoom: (name: string) => `Edit ${name}`,
  more: (name: string) => `More actions for ${name}`,
  deactivate: "Deactivate",
  deactivateTitle: (name: string) => `Deactivate ${name}?`,
  deactivateText: "Nobody can book it any more.",
  empty: "No meeting rooms yet",
  emptyHint: "Add the first one so people can book it.",
} as const;
