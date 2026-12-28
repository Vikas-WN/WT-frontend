"use client";

import { useState } from "react";

import { InputField } from "@/components/dashboard/ui/forms";
import { ONBOARDING_COPY as COPY } from "@/constants/onboarding";

/** Takes letters and numbers only, and says so when something else was typed. */
export function EmployeeIdField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  // True after a character that is not allowed was typed and left out.
  const [rejected, setRejected] = useState(false);
  return (
    <InputField
      label="Employee ID"
      required
      autoComplete="off"
      description={COPY.idHint}
      value={value}
      error={rejected ? COPY.idError : null}
      onChange={(raw) => {
        const cleaned = raw.replace(/[^A-Za-z0-9]/g, "");
        setRejected(cleaned.length < raw.length);
        onChange(cleaned);
      }}
    />
  );
}
