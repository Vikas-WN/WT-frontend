import type { DateFormatPreference, DensityPreference, ThemePreference, WeekStartPreference } from "@/types/user-preferences";

export const SETTINGS_COPY = {
  title: "Settings",
  description: "How WebTrak looks, tells you things and shows dates.",
  navigation: "Settings sections",
  unsaved: "You have unsaved changes.",
  upToDate: "Your preferences are saved.",
  discard: "Discard",
  save: "Save changes",
  saving: "Saving…",
  adminOnly: "HR and Admin",
  appearance: { title: "Appearance", description: "Saved to your profile, on every device." },
  theme: { title: "Theme", hint: "System follows the setting of your device." },
  density: { title: "Density", hint: "Compact fits more rows on the screen." },
  festive: { title: "Festive look", hint: "Seasonal touches (Diwali, Holi, Christmas, cricket season) when your company turns them on." },
  feedback: { title: "Motion and sound", description: "What moves, sounds or buzzes while you work." },
  motion: { title: "Reduce motion", hint: "Fewer page and menu animations." },
  sound: { title: "Sound on approvals", hint: "A short, soft tone when you approve, reject or undo a request." },
  haptic: { title: "Vibration on approvals", hint: "A light buzz on phones and tablets that support it." },
  companion: { title: "Show the desk companion", hint: "Your companion and its pinned position are saved in this browser." },
  notifications: { title: "Notifications", description: "Where WebTrak may reach you." },
  emailClient: { title: "Email", hint: "One message when a ticket is given to you or someone mentions you." },
  descriptionClient: "How WebTrak looks and when it writes to you.",
  email: { title: "Email", hint: "Leave, birthdays and important HR updates to your work inbox." },
  inApp: { title: "In the app", hint: "Badges and messages while you work in WebTrak." },
  calendar: { title: "Date and time", description: "How dates and local time are shown to you." },
  weekStart: { title: "Week starts on", hint: "The first column in calendars." },
  dateFormat: { title: "Date format", hint: "How dates are written." },
  timezone: { title: "Timezone", hint: "For the local time in your account menu.", placeholder: "Select timezone", now: "Now" },
  useDetected: "Use this device's timezone",
} as const;

export const THEME_OPTIONS: ReadonlyArray<{ value: ThemePreference; label: string }> = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export const DENSITY_OPTIONS: ReadonlyArray<{ value: DensityPreference; label: string }> = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
];

export const WEEK_START_OPTIONS: ReadonlyArray<{ value: WeekStartPreference; label: string }> = [
  { value: "monday", label: "Monday" },
  { value: "sunday", label: "Sunday" },
];

export const DATE_FORMAT_OPTIONS: ReadonlyArray<{ value: DateFormatPreference; label: string }> = [
  { value: "DMY", label: "DD/MM/YYYY" },
  { value: "MDY", label: "MM/DD/YYYY" },
  { value: "YMD", label: "YYYY-MM-DD" },
];

export const TIMELOG_TASK_COPY = {
  title: "Time-log tasks",
  description: "The tasks and subtasks people choose from when they log time. Changes apply to every project.",
  maxHours: "Maximum hours per entry",
  maxHoursError: "Enter 0.5 to 24 hours in half-hour steps.",
  key: "Key",
  name: "Name",
  subtasks: "Subtasks",
  subtasksHint: "Separate subtasks with commas.",
  add: "Add task",
  save: "Save tasks",
  saved: "Time-log settings saved.",
  failed: "Could not save. Check that task keys and subtasks are unique.",
} as const;

export const SEASONAL_SETTINGS_COPY = {
  title: "Seasonal look",
  description: "Festival cards and optional celebrations on Home. The date decides which one appears, and anyone can turn it off for themselves.",
  show: "Show the seasonal look",
  noneActive: "Nothing is in season right now",
  upcoming: "Coming up",
  off: "off",
  preview: "Preview any look on your own screen by adding ?season=diwali (or holi, christmas, cricket) to the address.",
  save: "Save seasonal look",
} as const;
