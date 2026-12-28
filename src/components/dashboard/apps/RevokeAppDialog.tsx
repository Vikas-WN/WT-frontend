"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function RevokeAppDialog({ open, appName, loading, onClose, onConfirm }: {
  open: boolean;
  appName: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmDialog
      open={open}
      tone="danger"
      title={`Revoke ${appName}?`}
      description="Its key stops working at once, and the application that uses it loses access."
      confirmLabel="Revoke"
      loading={loading}
      onCancel={onClose}
      onConfirm={onConfirm}
    />
  );
}
