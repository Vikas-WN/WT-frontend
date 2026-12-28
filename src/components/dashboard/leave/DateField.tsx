"use client";

import { type ComponentProps, useId } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { RequiredMark } from "@/components/ui/required-mark";
import { cn } from "@/lib/utils";

type DateFieldProps = Omit<ComponentProps<typeof DatePicker>, "label" | "className"> & {
  label: string;
  /** The label beside the date, for a toolbar. */
  inline?: boolean;
};

/** A date with a label that belongs to it, so a click on the label and a screen reader both find the field. */
export function DateField({ label, inline = false, required, id, ...picker }: DateFieldProps) {
  const ownId = useId();
  const fieldId = id ?? ownId;
  return (
    <div className={cn("min-w-0", inline ? "flex items-center gap-2" : "space-y-1.5")}>
      <label htmlFor={fieldId} className={cn("text-sm font-medium", inline ? "text-wt-text-muted" : "block text-wt-text")}>
        {label}{required ? <> <RequiredMark /></> : null}
      </label>
      <DatePicker {...picker} id={fieldId} required={required} className={inline ? "w-36" : undefined} />
    </div>
  );
}
