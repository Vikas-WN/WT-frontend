"use client";

import { RequiredMark } from "@/components/ui/required-mark";
import { useEffect, useState } from "react";
import { RoleCheckList } from "@/components/dashboard/apps/RoleCheckList";
import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { APP_ACCESS_COPY } from "@/constants/appKeyAccess";
import { INTEGRATION_APP_ROLES } from "@/constants/appKeyRoles";
import { apiDateToInputValue } from "@/utils/apiDate";
import type { AppKeyResponse } from "@/types/apiKey";

type Mode = "create" | "edit";

export type AppFormValue = {
  name: string;
  description: string;
  expiresAt: string; // yyyy-mm-dd (empty for none)
  roles: string[];
};

export function AppFormDialog({
  open,
  mode,
  initial,
  loading,
  onClose,
  onSubmit,
  showRoles = true,
}: {
  open: boolean;
  mode: Mode;
  initial?: AppKeyResponse | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (value: AppFormValue) => void;
  /** Hide roles editor in edit mode (roles are edited on the detail page). */
  showRoles?: boolean;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setDescription(initial?.description ?? "");
    setExpiresAt(apiDateToInputValue(initial?.expires_at ?? ""));
    setRoles(initial?.roles ?? []);
  }, [open, initial]);

  const canSubmit = name.trim().length > 0;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({
      name: name.trim(),
      description: description.trim(),
      expiresAt: expiresAt,
      roles,
    });
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <WtFormDialog
      open={open}
      title={mode === "create" ? "Create app" : "Edit app"}
      description={
        mode === "create"
          ? "Issue a new bearer key. The full value is shown once, after creation."
          : "Update basic details. Manage roles from the app detail page."
      }
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={mode === "create" ? "Create" : "Save"}
      submittingLabel={mode === "create" ? "Creating…" : "Saving…"}
      submitDisabled={!canSubmit}
      loading={loading}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="app-name">Name<RequiredMark /></Label>
          <Input
            id="app-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Reporting Sync"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="app-description">Description</Label>
          <Textarea
            id="app-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this key used for?"
            rows={3}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="app-expires">
            Expires on <span className="text-wt-text-muted">(optional)</span>
          </Label>
          <Input
            id="app-expires"
            type="date"
            value={expiresAt}
            min={today}
            onChange={(e) => setExpiresAt(e.target.value)}
          />
        </div>

        {showRoles ? (
          <div className="space-y-2">
            <Label>Roles</Label>
            <p className="text-xs text-wt-text-muted">
              {APP_ACCESS_COPY.createHint}
            </p>
            <RoleCheckList options={INTEGRATION_APP_ROLES} value={roles} onChange={setRoles} />
          </div>
        ) : null}
      </div>
    </WtFormDialog>
  );
}
