"use client";

import type { ComponentProps } from "react";
import { ManagerPicker } from "@/components/dashboard/leave/ManagerPicker";
import { MANAGER_PICKER_COPY as COPY } from "@/constants/managerPicker";

type LeaveManagerSelectorProps = Omit<ComponentProps<typeof ManagerPicker>, "label" | "excludedEmails" | "allowManual"> & { label?: string };

/** The managers who decide a request. Someone missing from the list can be added by email. */
export function LeaveManagerSelector({ label = COPY.primary, ...props }: LeaveManagerSelectorProps) {
  return <ManagerPicker {...props} label={label} allowManual />;
}
