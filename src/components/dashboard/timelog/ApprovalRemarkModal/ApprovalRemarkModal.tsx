"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { RequiredMark } from "@/components/ui/required-mark";
import { Textarea } from "@/components/ui/textarea";
import { TIMELOG_REVIEW_COPY as COPY } from "@/constants/timelogReview";

type ApprovalRemarkModalProps = {
  open: boolean;
  title: string;
  actionLabel: string;
  actionVariant?: "brand" | "destructive";
  loading?: boolean;
  /** When false, only a confirmation is shown (no remarks textarea). */
  showRemarkField?: boolean;
  remarkPlaceholder?: string;
  description?: string;
  onConfirm: (remark: string) => void;
  onCancel: () => void;
};

/** Asks for the reason a rejection needs. Focus, Escape and going back to the button come from Base UI. */
export function ApprovalRemarkModal(props: ApprovalRemarkModalProps) {
  return props.open ? <RemarkForm {...props} /> : null;
}

function RemarkForm({ title, actionLabel, actionVariant = "brand", loading = false, showRemarkField = true, remarkPlaceholder = COPY.rejectPlaceholder, description, onConfirm, onCancel }: ApprovalRemarkModalProps) {
  // UI state: the reason being written.
  const [remark, setRemark] = useState("");
  const fieldId = useId();
  return (
    <AlertDialog.Root open onOpenChange={(next) => { if (!next && !loading) onCancel(); }}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop forceRender className="wt-modal-overlay fixed inset-0 z-[210] bg-slate-950/40 dark:bg-black/60" />
        <AlertDialog.Popup className="wt-confirm-panel fixed left-1/2 top-1/2 z-[211] max-h-[calc(100dvh-32px)] w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-wt-border bg-wt-surface-1 text-wt-text shadow-[var(--wt-shadow-lg)] outline-none">
          <div className="px-5 pb-5 pt-4">
            <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
            {description ? <AlertDialog.Description className="mt-1.5 text-sm text-wt-text-muted [overflow-wrap:anywhere]">{description}</AlertDialog.Description> : null}
            {showRemarkField ? (
              <div className="mt-4 space-y-1.5">
                <label htmlFor={fieldId} className="text-sm font-medium text-wt-text">{COPY.reason} <RequiredMark /></label>
                <Textarea id={fieldId} rows={3} required placeholder={remarkPlaceholder} value={remark} onChange={(event) => setRemark(event.target.value)} disabled={loading} autoFocus />
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-wt-border bg-wt-surface-2 px-5 py-3">
            <Button variant="outline" type="button" onClick={onCancel} disabled={loading}>{COPY.cancel}</Button>
            <Button variant={actionVariant} type="button" disabled={loading || (showRemarkField && !remark.trim())} onClick={() => onConfirm(remark.trim())}>
              {loading ? COPY.saving : actionLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
