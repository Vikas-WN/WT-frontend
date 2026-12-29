"use client";

import { Pencil } from "lucide-react";
import { useRef, useState } from "react";

import { SpaceLogo } from "@/components/dashboard/spaces/SpaceLogo";
import { ImageCropDialog } from "@/components/dashboard/ui/ImageCropDialog";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { SPACE_LOGO_COPY as COPY, SPACE_LOGO_TYPES } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space } from "@/types/space";

const PENCIL_CLASS = "absolute -bottom-1 -right-1 size-6 rounded-full border border-wt-border-md bg-wt-surface-raised p-0 text-wt-text hover:bg-wt-brand hover:text-wt-brand-text pointer-coarse:size-8";

/** The space's picture with a pencil on it. A chosen picture is first placed in the circle, then saved. */
export function SpaceLogoEditor({ space }: { space: Space }) {
  const change = useChangeSpace();
  const input = useRef<HTMLInputElement>(null);
  // UI state: the picture that is being cropped.
  const [picked, setPicked] = useState<File | null>(null);

  const save = (file: File | null) => change.mutate(() => spaceService.logo(space.key, file), { onSuccess: () => showSuccessToast(file ? COPY.saved : COPY.removed) });
  const choose = () => input.current?.click();
  const pencil = <Button variant="ghost" size="icon-xs" className={PENCIL_CLASS} disabled={change.isPending} aria-label={COPY.change} title={COPY.change} />;
  const icon = <Pencil aria-hidden className="size-3" />;

  return (
    <span className="relative inline-flex shrink-0">
      <SpaceLogo space={space} size="lg" />
      {space.logo_version ? (
        <Menu>
          <MenuTrigger render={pencil}>{icon}</MenuTrigger>
          <MenuContent>
            <MenuItem onClick={choose}>{COPY.choose}</MenuItem>
            <MenuItem danger onClick={() => save(null)}>{COPY.remove}</MenuItem>
          </MenuContent>
        </Menu>
      ) : <Button variant="ghost" size="icon-xs" className={PENCIL_CLASS} disabled={change.isPending} aria-label={COPY.change} title={COPY.change} onClick={choose}>{icon}</Button>}
      <input hidden ref={input} type="file" accept={SPACE_LOGO_TYPES} onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) setPicked(file);
      }} />
      {picked ? <ImageCropDialog file={picked} title={COPY.crop} whole onCancel={() => setPicked(null)} onConfirm={(file) => { setPicked(null); save(file); }} /> : null}
    </span>
  );
}
