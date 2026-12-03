/** Screenshots shown in the handbook, taken from WebTrak with made-up people. Each has a light and a dark file in
 *  `public/guide/pulse/`. */
export const GUIDE_SCREENSHOT_SIZE = { width: 1920, height: 1290 } as const;

export type GuideScreenshotId =
  | "employee-review"
  | "employee-kpis"
  | "employee-path"
  | "employee-summary"
  | "manager-team"
  | "hr-overview"
  | "hr-windows"
  | "hr-approvals"
  | "hr-insights";

export interface GuideShot {
  id: GuideScreenshotId;
  /** What the picture shows: the alt text and the caption. */
  caption: string;
}

export function guideScreenshotSrc(id: GuideScreenshotId, theme: "light" | "dark"): string {
  return `/guide/pulse/${id}-${theme}.webp`;
}

export const GUIDE_SCREENSHOT_COPY = {
  enlarge: "Enlarge screenshot",
  close: "Close",
} as const;
