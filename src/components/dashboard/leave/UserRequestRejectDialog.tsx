"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { UI_COPY } from "@/constants/uiCopy";

type UserRequestRejectDialogProps = {
  open: boolean;
  title: string;
  description: string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  confirmLabel: string;
  confirmingLabel: string;
  reason: string;
  onReasonChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
  confirmDisabled?: boolean;
  loading?: boolean;
};

/** Asks for the reason a rejection needs. Focus, Escape and going back to the button come from Base UI. */
export function UserRequestRejectDialog(props: UserRequestRejectDialogProps) {
  const { open, title, description, reasonLabel = "Reason", reasonPlaceholder = "Enter reason", loading = false, reason, onCancel } = props;
  const fieldId = useId();
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => { if (!next && !loading) onCancel(); }}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop forceRender className="wt-modal-overlay fixed inset-0 z-[210] bg-slate-950/40 dark:bg-black/60" />
        <AlertDialog.Popup className="wt-confirm-panel fixed left-1/2 top-1/2 z-[211] max-h-[calc(100dvh-32px)] w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-wt-border bg-wt-surface-1 text-left whitespace-normal text-wt-text shadow-[var(--wt-shadow-lg)] outline-none">
          <div className="px-5 pb-5 pt-4">
            <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-1.5 text-sm text-wt-text-muted">{description}</AlertDialog.Description>
            <div className="mt-4 space-y-1.5">
              <label htmlFor={fieldId} className="block text-sm font-medium text-wt-text">{reasonLabel} <RequiredMark /></label>
              <Textarea id={fieldId} rows={3} required autoFocus value={reason} placeholder={reasonPlaceholder} disabled={loading} onChange={(event) => props.onReasonChange(event.target.value)} />
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-wt-border bg-wt-surface-2 px-5 py-3">
            <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>{UI_COPY.cancel}</Button>
            <Button type="button" variant="destructive" onClick={props.onConfirm} disabled={props.confirmDisabled || loading || !reason.trim()}>{loading ? props.confirmingLabel : props.confirmLabel}</Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
