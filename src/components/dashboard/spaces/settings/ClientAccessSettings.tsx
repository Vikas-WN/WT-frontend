"use client";

import { useState } from "react";

import { SettingsCard } from "@/components/dashboard/spaces/settings/SettingsCard";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CLIENT_ACCESS_COPY as COPY } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space } from "@/types/space";

/** Whether people of the client may come into this space. */
export function ClientAccessSettings({ space }: { space: Space }) {
  const change = useChangeSpace();
  // UI state: the question before the door is opened or closed.
  const [asking, setAsking] = useState(false);
  const open = space.clients_allowed;
  const save = () => change.mutate(() => spaceService.update(space.key, { clients_allowed: !open }), {
    onSuccess: () => showSuccessToast(open ? COPY.closed : COPY.opened),
    onSettled: () => setAsking(false),
  });

  return (
    <SettingsCard title={COPY.title} hint={COPY.hint}>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-wt-text"><span className="font-medium">{open ? COPY.on : COPY.off}</span> <span className="text-wt-text-muted">{COPY.count(space.clients)}</span></p>
        <Button variant="outline" onClick={() => setAsking(true)}>{open ? COPY.close : COPY.open}</Button>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-sm text-wt-text-muted">{COPY.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      <ConfirmDialog open={asking} tone={open ? "danger" : "default"} title={open ? COPY.closeTitle : COPY.openTitle} description={open ? COPY.closeHint : COPY.openHint} confirmLabel={open ? COPY.close : COPY.open} loading={change.isPending} onCancel={() => setAsking(false)} onConfirm={save} />
    </SettingsCard>
  );
}
