"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function LogoutConfirmDialog({ open, loading = false, onCancel, onConfirm }: {
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmDialog
      open={open}
      title="Sign out of WebTrak?"
      description="You need to sign in again to come back. Changes you haven't saved may be lost."
      confirmLabel="Sign out"
      loading={loading}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
