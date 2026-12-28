import type { FollowUpStage } from "@/types/kpi";

/** Where a review can be, in the order it travels. */
export const FOLLOW_UP_STAGES: readonly { key: FollowUpStage; label: string; bar: string }[] = [
  { key: "NOT_STARTED", label: "Not started", bar: "bg-wt-danger-solid" },
  { key: "DRAFT", label: "In draft", bar: "bg-wt-text-faint" },
  { key: "SENT_BACK", label: "Sent back", bar: "bg-wt-warning-solid" },
  { key: "WITH_MANAGER", label: "With managers", bar: "bg-wt-info-solid" },
  { key: "WITH_HR", label: "Awaiting HR", bar: "bg-wt-brand" },
  { key: "DONE", label: "Approved", bar: "bg-wt-success-solid" },
];
export const EMPLOYEE_STAGE_LABEL = { NOT_STARTED: "Not started", DRAFT: "In draft", SENT_BACK: "Sent back" } as const;
