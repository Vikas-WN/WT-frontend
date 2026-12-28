/** Filled status badges — no outline border, semantic background colors. */
export const FILLED_BADGE_BASE =
  "border-transparent rounded-sm px-1.5 py-px text-xs font-medium";

export const BADGE_TONE = {
  success:
    "bg-wt-success-soft text-wt-success",
  danger: "bg-wt-danger-soft text-wt-danger",
  warning: "bg-wt-warning-soft text-wt-warning",
  info: "bg-wt-info-soft text-wt-info",
  violet:
    "bg-wt-info-soft text-wt-info",
  neutral: "bg-wt-surface-3 text-wt-text-muted",
  slate: "bg-wt-surface-3 text-wt-text-muted",
} as const;

export function filledBadgeClass(tone: keyof typeof BADGE_TONE): string {
  return `${FILLED_BADGE_BASE} ${BADGE_TONE[tone]}`;
}
