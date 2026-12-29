"use client";

import { useState } from "react";

import { SettingsCard } from "@/components/dashboard/spaces/settings/SettingsCard";
import { InputField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DELETE_SPACE_COPY as COPY } from "@/constants/spaces";
import { useDeleteSpace } from "@/hooks/spaces/useSpaces";
import type { Space } from "@/types/space";
import { cleanSpaceKey } from "@/utils/spaces";

/** Deletes the space with everything in it. The key has to be typed, because it can't be undone. */
export function DeleteSpaceSettings({ space }: { space: Space }) {
  const remove = useDeleteSpace(space.key);
  // UI state: the question, and the key as typed so far.
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState("");
  const close = () => { setAsking(false); setTyped(""); };

  return (
    <SettingsCard title={COPY.title} hint={COPY.hint}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-wt-text-muted">{COPY.stays}</p>
        <Button variant="destructive" onClick={() => setAsking(true)}>{COPY.button}</Button>
      </div>
      <ConfirmDialog open={asking} tone="danger" title={COPY.question(space.name)} description={COPY.gone} confirmLabel={COPY.button} confirmDisabled={typed !== space.key} loading={remove.isPending} onCancel={close} onConfirm={() => remove.mutate(typed)}>
        <div className="mt-4"><InputField label={COPY.type(space.key)} value={typed} onChange={(text) => setTyped(cleanSpaceKey(text))} autoComplete="off" /></div>
      </ConfirmDialog>
    </SettingsCard>
  );
}
