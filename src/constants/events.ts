import type { BADGE_TONE } from "@/components/dashboard/ui/badgeTones";
import type { EventType, RsvpChoice } from "@/types/event";

export const EVENT_QUERY_KEYS = {
  list: (params: object) => ["events", "list", params] as const,
  attendees: (id: number) => ["events", "attendees", id] as const,
  all: ["events"] as const,
};

export const EVENT_REFRESH_MS = 60_000;
export const EVENT_HOME_LIMIT = 3;

export const EVENT_TYPE_OPTIONS: ReadonlyArray<{ value: EventType; label: string; tone: keyof typeof BADGE_TONE }> = [
  { value: "TOWN_HALL", label: "Town hall", tone: "info" },
  { value: "TRAINING", label: "Training", tone: "violet" },
  { value: "TEAM_OUTING", label: "Team outing", tone: "success" },
  { value: "CELEBRATION", label: "Celebration", tone: "warning" },
  { value: "MEETING", label: "Meeting", tone: "slate" },
  { value: "OTHER", label: "Event", tone: "neutral" },
];

export const RSVP_OPTIONS: ReadonlyArray<{ value: RsvpChoice; label: string }> = [
  { value: "GOING", label: "Going" },
  { value: "MAYBE", label: "Maybe" },
  { value: "NOT_GOING", label: "Can't go" },
];

export const EVENT_COPY = {
  pageTitle: "Events",
  pageDescription: "What's coming up, and your answer. You also find the events you organise here.",
  tabUpcoming: "Upcoming",
  tabPast: "Past",
  emptyPastTitle: "No past events",
  emptyPastDescription: "Events that have finished will show up here.",
  searchPlaceholder: "Search events",
  linkGone: "That event is no longer available.",
  typeLabel: "Type",
  allTypes: "All types",
  count: (n: number) => `${n} ${n === 1 ? "event" : "events"}`,
  yourAnswer: "Your answer",
  replyBy: (date: string) => `Reply by ${date}`,
  when: "When",
  where: "Where",
  organiser: "Organised by",
  deadline: "Reply by",
  spots: "Spots left",
  spotsOf: (left: number, capacity: number | null) => (capacity ? `${left} of ${capacity}` : String(left)),
  details: "Details",
  going: (n: number, maybe: number) => (maybe > 0 ? `${n} going, ${maybe} maybe` : `${n} going`),
  replied: (n: number, total: number) => `${n} of ${total} replied`,
  more: (title: string) => `More actions for ${title}`,
  noReply: "No reply yet",
  nobodyHere: "Nobody.",
  attendeesFailed: "Couldn't load who is coming.",
  retry: "Try again",
  tabOrganising: "Organising",
  create: "New event",
  emptyUpcomingTitle: "Nothing coming up",
  emptyUpcomingDescription: "Events you're invited to will show up here.",
  emptyOrganisingTitle: "No events yet",
  emptyOrganisingDescription: "Create an event, choose who's invited, and track the RSVPs.",
  cancelled: "Cancelled",
  rsvpClosed: "Replies closed",
  full: "Full",
  whoIsComing: "Who's coming",
  cancelEvent: "Cancel event",
  restoreEvent: "Restore event",
  composerTitle: "New event",
  composerDescription: "Set the details and who's invited. They're notified straight away.",
  homeTitle: "Upcoming events",
  homeEmpty: "No upcoming events.",
  homeCta: "See all",
} as const;

export const EVENT_FORM_COPY = {
  name: "Event name",
  nameExample: "Quarterly town hall",
  location: "Location",
  locationExample: "Room, address or link",
  date: "Date",
  start: "Starts",
  end: "Ends",
  endBeforeStart: "End time must be after start time.",
  details: "Details",
  detailsExample: "Agenda, what to bring…",
  capacity: "Limit spots (optional)",
  noLimit: "No limit",
  capacityError: "Spots must be a whole number of 1 or more.",
  deadline: "Reply by (optional)",
  submit: "Create event",
  submitting: "Creating…",
} as const;
