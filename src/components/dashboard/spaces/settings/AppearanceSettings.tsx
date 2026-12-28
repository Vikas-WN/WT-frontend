"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PRIORITIES, PRIORITY_LABEL } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space } from "@/types/space";
import { SpaceLogo } from "../SpaceLogo";
import { PriorityMark } from "../TicketMarks";
import { SettingsCard } from "./SettingsCard";
import { SymbolPicker } from "./SymbolPicker";

export function AppearanceSettings({ space }: { space: Space }) {
  const change = useChangeSpace();
  const input = useRef<HTMLInputElement>(null);
  const [icons, setIcons] = useState(space.priority_icons ?? {});
  function upload(file: File | null) {
    if (file && file.size > 2 * 1024 * 1024) return showErrorToast("Choose a logo up to 2 MB.");
    change.mutate(() => spaceService.logo(space.key, file), { onSuccess: () => showSuccessToast("Logo updated") });
  }
  return (
    <div className="space-y-5">
      <SettingsCard title="Space logo" hint="Use a square PNG, JPEG or WebP up to 2 MB. Changes apply immediately.">
        <div className="flex flex-wrap items-center gap-3">
          <SpaceLogo space={space} />
          <input hidden ref={input} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) upload(file);
          }} />
          <Button variant="outline" disabled={change.isPending} onClick={() => input.current?.click()}>{space.logo_version ? "Replace logo" : "Upload logo"}</Button>
          {space.logo_version && <Button variant="ghost" disabled={change.isPending} onClick={() => upload(null)}>Remove</Button>}
        </div>
      </SettingsCard>
      <SettingsCard title="Priority icons" hint="Choose a symbol or use Auto for the standard priority arrows." disabled={change.isPending}
        onSave={() => change.mutate(() => spaceService.update(space.key, { priority_icons: icons }), { onSuccess: () => showSuccessToast("Priority icons saved") })}>
        <div className="grid gap-3 sm:grid-cols-2">
          {PRIORITIES.map((priority) => (
            <div key={priority} className="flex items-center justify-between gap-2 rounded-xl bg-wt-surface-2 p-3">
              <PriorityMark priority={priority} symbol={icons[priority]} long />
              <SymbolPicker label={`Icon for ${PRIORITY_LABEL[priority]}`} value={icons[priority]} onChange={(symbol) => {
                const next = { ...icons };
                if (symbol) next[priority] = symbol;
                else delete next[priority];
                setIcons(next);
              }} />
            </div>
          ))}
        </div>
      </SettingsCard>
    </div>
  );
}
