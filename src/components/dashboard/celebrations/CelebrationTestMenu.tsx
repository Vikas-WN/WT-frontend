"use client";

import { useState } from "react";
import { MessageSquare, MoreHorizontal, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { CELEBRATION_COPY as COPY, CELEBRATION_KIND } from "@/constants/celebrationPosts";
import { usePreviewCelebration } from "@/hooks/celebrations/useCelebrationPosts";
import type { CelebrationPostKind } from "@/types/celebrationPosts";

interface CelebrationTestMenuProps {
  kind: CelebrationPostKind;
  /** The name of the space chosen for this kind, once there is one. */
  spaceName: string | null;
  canSend: boolean;
}

/** Try a post out: in the chosen space, where everyone sees it, or only in the reader's own chat. */
export function CelebrationTestMenu({ kind, spaceName, canSend }: CelebrationTestMenuProps) {
  const preview = usePreviewCelebration();
  // UI state: whether the "everyone will see it" question is open.
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Menu>
        <MenuTrigger render={<Button variant="ghost" size="icon-sm" disabled={!canSend || preview.isPending} aria-label={COPY.more(CELEBRATION_KIND[kind].channel)} />}><MoreHorizontal aria-hidden /></MenuTrigger>
        <MenuContent>
          <MenuItem onClick={() => preview.mutate({ kind, to: "me" })}><MessageSquare aria-hidden />{COPY.testMe}</MenuItem>
          <MenuItem disabled={!spaceName} onClick={() => setAsking(true)}><Send aria-hidden />{COPY.testSpace}</MenuItem>
        </MenuContent>
      </Menu>
      <ConfirmDialog
        open={asking}
        title={COPY.testTitle(spaceName ?? "")}
        description={COPY.testText}
        confirmLabel={COPY.testConfirm}
        loading={preview.isPending}
        onConfirm={() => preview.mutate({ kind, to: "space" }, { onSettled: () => setAsking(false) })}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
