/** Home's cards, in their default order. A wide card is followed by one about as tall, because cards in a row share their height. See docs/HOME_DASHBOARD_CUSTOMIZATION.md. */
export const HOME_WIDGET_IDS = [
  "week",
  "coming-up",
  "leave-balance",
  "attendance",
  "whos-out",
  "time-spent",
  "approvals",
  "news",
  "celebrations",
  "learning",
  "projects",
  "holidays",
  "handbook",
] as const;
export type HomeWidgetId = (typeof HOME_WIDGET_IDS)[number];

/** Wide cards take two of the three columns; everything else takes one. */
export const HOME_WIDGET_DEFAULT_SIZES: Record<string, "wide"> = { week: "wide", "leave-balance": "wide", approvals: "wide", attendance: "wide", news: "wide" };

export const HOME_WIDGET_TITLES: Record<HomeWidgetId, string> = {
  week: "My week",
  "coming-up": "Coming up",
  approvals: "Pending approvals",
  "leave-balance": "My leave",
  attendance: "Who's where today",
  "whos-out": "Who's out",
  "time-spent": "Where my time went",
  news: "News and events",
  projects: "My projects",
  learning: "My learning",
  holidays: "Upcoming holidays",
  celebrations: "Celebrations",
  handbook: "Employee handbook",
};
