"use client";

import { useEffect, useState } from "react";

import { RoleCheckList } from "@/components/dashboard/apps/RoleCheckList";
import { Button } from "@/components/ui/button";
import { selectableAppRoles } from "@/constants/appKeyRoles";
import { APPS_COPY as COPY } from "@/constants/apps";
import { useUpdateAppRoles } from "@/hooks/apps/useApps";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import type { AppKeyResponse } from "@/types/apiKey";

const sorted = (roles: readonly string[]) => [...roles].sort().join();

export function AppRolesPanel({ app }: { app: AppKeyResponse }) {
  const updateRoles = useUpdateAppRoles(app.id);
  // Choices that are not saved yet.
  const [draft, setDraft] = useState<string[]>(app.roles);
  // Take on what the server says after a save or a refresh.
  useEffect(() => setDraft(app.roles), [app.roles]);
  const dirty = sorted(draft) !== sorted(app.roles);

  const save = async () => {
    try {
      await updateRoles.mutateAsync({ roles: draft });
      showSuccessToast("Roles updated");
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : "Failed to update roles");
    }
  };

  return (
    <div className="max-w-2xl space-y-3">
      <p className="text-sm text-wt-text-muted">{COPY.rolesHint}</p>
      <RoleCheckList options={selectableAppRoles(app)} value={draft} onChange={setDraft} />
      <div className="flex gap-2 pt-1">
        <Button onClick={() => void save()} disabled={!dirty || updateRoles.isPending}>{updateRoles.isPending ? COPY.saving : COPY.saveRoles}</Button>
        <Button variant="outline" onClick={() => setDraft(app.roles)} disabled={!dirty || updateRoles.isPending}>{COPY.reset}</Button>
      </div>
    </div>
  );
}
