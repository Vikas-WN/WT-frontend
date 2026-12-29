"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  loading?: boolean;
  /** Something in `children` still has to be filled in. */
  confirmDisabled?: boolean;
  /** Extra content under the description, e.g. a summary of what is about to be confirmed. */
  children?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Accessible focus trapping, Escape handling and focus restoration come from Base UI. */
export function ConfirmDialog({ open, title, description, confirmLabel = "Confirm", cancelLabel = "Cancel", tone = "default", loading = false, confirmDisabled = false, children, onConfirm, onCancel }: ConfirmDialogProps) {
  const danger = tone === "danger";
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => { if (!next && !loading) onCancel(); }}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop forceRender className="wt-modal-overlay fixed inset-0 z-[200] bg-slate-950/40 dark:bg-black/60" />
        <AlertDialog.Popup className="wt-confirm-panel fixed left-1/2 top-1/2 z-[201] max-h-[calc(100dvh-32px)] w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-wt-border bg-wt-surface-1 text-wt-text shadow-[var(--wt-shadow-lg)] outline-none">
          <div className="px-5 pb-5 pt-4">
            <AlertDialog.Title className="flex items-start gap-2 text-lg font-semibold">
              {danger ? <AlertTriangle className="mt-1 size-4 shrink-0 text-wt-danger" aria-hidden /> : null}
              {title}
            </AlertDialog.Title>
            {description ? <AlertDialog.Description className="mt-1.5 text-sm text-wt-text-muted [overflow-wrap:anywhere]">{description}</AlertDialog.Description> : null}
            {children}
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-wt-border bg-wt-surface-2 px-5 py-3">
            <Button variant="outline" disabled={loading} onClick={onCancel}>{cancelLabel}</Button>
            <Button variant={danger ? "destructive" : "brand"} disabled={loading || confirmDisabled} onClick={onConfirm}>{loading ? "Please wait…" : confirmLabel}</Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
