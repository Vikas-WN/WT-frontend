"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function EmployeeDeleteDialog({
  open,
  employeeName,
  employeeEmail,
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  employeeName: string;
  employeeEmail: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmDialog
      open={open}
      tone="danger"
      title={employeeName.trim() ? `Delete ${employeeName.trim()}?` : "Delete this employee?"}
      description={`${employeeEmail.trim() ? `${employeeEmail.trim()} ` : "They "}will be removed from People for good. The account is deactivated and they can no longer sign in.`}
      confirmLabel="Delete employee"
      loading={loading}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
