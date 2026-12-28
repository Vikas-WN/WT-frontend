"use client";

import { useState } from "react";
import { Bug } from "lucide-react";

import { ReportBugDialog } from "@/components/dashboard/bug-reports/ReportBugDialog";
import { HEADER_ICON_BUTTON_CLASS } from "@/components/dashboard/ui/sidebarLayout";
import { cn } from "@/lib/utils";
import { BUG_REPORT_COPY } from "@/constants/bugReports";

/** Header shortcut: raise a bug from whatever page you're on. */
export function ReportBugButton() {
  // Whether the form is open.
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={BUG_REPORT_COPY.buttonLabel}
        title={BUG_REPORT_COPY.buttonLabel}
        className={cn(HEADER_ICON_BUTTON_CLASS, "max-sm:hidden")}
      >
        <Bug className="size-[18px]" strokeWidth={1.75} aria-hidden />
      </button>
      {open ? <ReportBugDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}
