"use client";

import type { ComponentProps } from "react";
import { ManagerPicker } from "@/components/dashboard/leave/ManagerPicker";
import { MANAGER_PICKER_COPY as COPY } from "@/constants/managerPicker";

type LeaveAdditionalRecipientsSelectorProps = Pick<ComponentProps<typeof ManagerPicker>, "selectedEmails" | "onChange" | "excludedEmails" | "disabled" | "id">;

/** The secondary managers. The primary ones cannot be chosen again. */
export function LeaveAdditionalRecipientsSelector(props: LeaveAdditionalRecipientsSelectorProps) {
  return <ManagerPicker {...props} label={COPY.secondary} required />;
}
