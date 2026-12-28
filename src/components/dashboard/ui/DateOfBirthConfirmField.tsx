"use client";

import { useEffect, useMemo, useRef } from "react";
import { DatePickerField } from "@/components/dashboard/ui/forms";
import { cn } from "@/lib/utils";
import { showErrorToast } from "@/lib/toast";
import { formatApiDate, parseApiDate, toApiDateParam } from "@/utils/apiDate";

function ageFromDob(isoDate: string, today = new Date()): number | null {
  const normalized = toApiDateParam(isoDate);
  if (!normalized) return null;
  const dob = parseApiDate(normalized);
  if (!dob) return null;
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age -= 1;
  return age;
}

export type DateOfBirthConfirmFieldProps = {
  value: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  onChange: (value: string) => void;
};

/** Plain, always-editable Date of Birth field with an age readout. Used to
 *  lock once a value had ever been set (confirm-then-lock workflow) — that
 *  restriction was removed on both frontend and backend, so this is now an
 *  ordinary required field like any other. */
export function DateOfBirthConfirmField({
  value,
  required = true,
  disabled = false,
  className,
  onChange,
}: DateOfBirthConfirmFieldProps) {
  const age = useMemo(() => (value ? ageFromDob(value) : null), [value]);
  const ageValid = age !== null && age >= 18;
  const invalidToastShownRef = useRef(false);

  useEffect(() => {
    if (!value || age === null) {
      invalidToastShownRef.current = false;
      return;
    }
    if (ageValid) {
      invalidToastShownRef.current = false;
      return;
    }
    if (!invalidToastShownRef.current) {
      invalidToastShownRef.current = true;
      showErrorToast("Employees must be at least 18 years old. Please check the date.");
    }
  }, [age, ageValid, value]);

  return (
    <div className={cn("sm:col-span-2", className)}>
      <DatePickerField
        label="Date of birth"
        required={required}
        disabled={disabled}
        max={formatApiDate(new Date())}
        value={value}
        onChange={onChange}
      />
      {value && age !== null && ageValid ? (
        <p className="mt-1.5 text-xs text-wt-text-muted" role="status">Age: {age} years</p>
      ) : null}
    </div>
  );
}

export function isDobReadyToSave(value: string): boolean {
  if (!value.trim()) return false;
  const age = ageFromDob(value);
  return age !== null && age >= 18;
}
