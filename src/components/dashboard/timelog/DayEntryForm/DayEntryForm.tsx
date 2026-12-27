"use client";

import { RequiredHint } from "@/components/ui/required-mark";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  MODAL_BODY_CLASS, MODAL_FOOTER_CLASS, MODAL_HEADER_CLASS, MODAL_OVERLAY_CLASS, MODAL_PANEL_CLASS, SECTION_TITLE_CLASS,
} from "@/components/dashboard/ui/uiLayout";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { useDayEntryForm } from "@/hooks/timelog/useDayEntryForm";
import { cn } from "@/lib/utils";
import { isApprovedCorrection, isRejectedTimelog } from "@/utils/timelog/employeeEditability";
import { ManagerRemark } from "../ManagerRemark";
import type { DayEntryFormProps } from "./DayEntryForm.types";
import { EntryWhenSection } from "./EntryWhenSection";
import { EntryWorkSection } from "./EntryWorkSection";

const COPY = ADD_TIME_COPY.form;

/** Add or edit one entry. A centred dialog; on phones it rises from the bottom edge. */
export function DayEntryForm(props: DayEntryFormProps) {
  const state = useDayEntryForm(props);
  // A change to an approved entry has no draft: it goes straight to HR and Admin.
  const correcting = isApprovedCorrection(props.entry);
  const fixing = isRejectedTimelog(props.entry?.status);
  const title = state.isNew ? COPY.addTitle : correcting ? COPY.correctTitle : fixing ? COPY.fixTitle : COPY.editTitle;
  const submitLabel = correcting ? COPY.sendToHr : fixing ? COPY.resubmit : COPY.submit;
  const locked = state.busy || props.actionLoading;
  const panelRef = useRef<HTMLDivElement>(null);

  const openerRef = useRef<Element | null>(null);
  const returnFrame = useRef(0);

  // Side effect: keyboard focus moves into the dialog when it opens and back to where it was when it closes.
  useEffect(() => {
    // React's development double-mount closes and reopens at once: keep the first opener, drop the pending return.
    cancelAnimationFrame(returnFrame.current);
    openerRef.current ??= document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      const opener = openerRef.current;
      // One frame later: right after a save the "Add time" button is still disabled and cannot take focus.
      if (opener instanceof HTMLElement) returnFrame.current = requestAnimationFrame(() => {
        opener.focus({ preventScroll: true });
        // After a submit the button that opened the form is gone or still disabled: stay in the day's entries.
        if (document.activeElement !== opener) document.querySelector<HTMLElement>("[data-day-entries]")?.focus({ preventScroll: true });
      });
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className={cn(MODAL_OVERLAY_CLASS, "max-sm:px-0! max-sm:pb-0!")} role="presentation" onClick={() => { if (!locked) props.onCancel(); }}>
      <div
        ref={panelRef}
        tabIndex={-1}
        data-entry-form
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-entry-form-title"
        className={cn(MODAL_PANEL_CLASS, "wt-sheet-panel max-w-xl outline-none max-sm:mt-auto max-sm:mb-0 max-sm:rounded-b-none!")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={MODAL_HEADER_CLASS}>
          <h2 id="day-entry-form-title" className={SECTION_TITLE_CLASS}>{title}</h2>
        </div>
        <div className={cn(MODAL_BODY_CLASS, "space-y-5")}>
          {correcting ? <p className="rounded-lg border border-wt-border bg-wt-surface-2 px-3 py-2 text-sm text-wt-text">{COPY.correctNote}</p> : null}
          {props.entry ? <ManagerRemark status={props.entry.status} remark={props.entry.manager_comment} /> : null}
          <EntryWhenSection
            state={state}
            entry={props.entry}
            dayEntries={props.dayEntries}
            projectOptions={props.projectOptions}
            maxEntryHours={props.maxEntryHours}
            selectedDate={props.selectedDate}
            onDateChange={props.onDateChange}
          />
          <EntryWorkSection state={state} projectOptions={props.projectOptions} />
        </div>
        <div className={cn(MODAL_FOOTER_CLASS, "py-4 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]")}>
          <Button variant="ghost" size="sm" type="button" disabled={locked} onClick={props.onCancel} className="mr-auto">{COPY.cancel}</Button>
          <RequiredHint />
          {correcting ? null : (
            <Button variant="outline" size="sm" type="button" disabled={state.busy} onClick={state.handleSave}>
              {state.pendingSave ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {state.pendingSave ? COPY.saving : COPY.save}
            </Button>
          )}
          <Button variant="brand" size="sm" type="button" disabled={state.busy} onClick={state.handleSaveAndSubmit}>
            {state.pendingSubmit ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {state.pendingSubmit ? COPY.submitting : submitLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
