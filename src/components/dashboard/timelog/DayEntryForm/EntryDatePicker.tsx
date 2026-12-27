"use client";

import { useRef } from "react";
import { FieldLabel } from "@/components/dashboard/ui/forms";
import { FORM_CONTROL_CLASS, FORM_FIELD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { cn } from "@/lib/utils";
import { apiDateToInputValue, inputValueToApiDate, parseApiDate } from "@/utils/apiDate";

const COPY = ADD_TIME_COPY.form;

export function EntryDatePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const date = parseApiDate(value);
  const label = date?.toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long",
  }) ?? COPY.datePlaceholder;
  const today = apiDateToInputValue(new Date().toLocaleDateString("en-GB"));
  return (
    <div className={FORM_FIELD_CLASS}>
      <FieldLabel label={COPY.date} required />
      <div className="relative">
        <button type="button" className={cn(FORM_CONTROL_CLASS, "w-full text-left whitespace-nowrap")}
          onClick={() => {
            try { input.current?.showPicker?.(); }
            catch { input.current?.focus(); }
          }}>
          {label}
        </button>
        <input ref={input} type="date" aria-label={COPY.dateInput} value={apiDateToInputValue(value)}
          max={today} onChange={(e) => onChange(inputValueToApiDate(e.target.value))}
          className="absolute bottom-0 left-0 h-px w-px opacity-0" />
      </div>
    </div>
  );
}
