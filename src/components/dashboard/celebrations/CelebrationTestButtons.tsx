"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY as COPY } from "@/constants/celebrationPosts";
import { usePreviewCelebration } from "@/hooks/celebrations/useCelebrationPosts";
import type { CelebrationPostKind } from "@/types/celebrationPosts";

interface CelebrationTestButtonsProps {
  kind: CelebrationPostKind;
  /** The name of the space chosen for this kind, once there is one. */
  spaceName: string | null;
  canSend: boolean;
}

/** Try a post out: in the chosen space, where everyone sees it, or only in the reader's own chat. */
export function CelebrationTestButtons({ kind, spaceName, canSend }: CelebrationTestButtonsProps) {
  const preview = usePreviewCelebration();
  // UI state: whether the "everyone will see it" question is open.
  const [asking, setAsking] = useState(false);
  const toSpace = () => preview.mutate({ kind, to: "space" }, { onSettled: () => setAsking(false) });
  return (
    <>
      <Button size="sm" variant="outline" disabled={!canSend || !spaceName || preview.isPending} onClick={() => setAsking(true)}>
        {COPY.testSpace}
      </Button>
      <Button size="sm" variant="ghost" disabled={!canSend || preview.isPending} onClick={() => preview.mutate({ kind, to: "me" })}>
        {COPY.testMe}
      </Button>
      <ConfirmDialog
        open={asking}
        title={COPY.testTitle(spaceName ?? "")}
        description={COPY.testText}
        confirmLabel={COPY.testConfirm}
        loading={preview.isPending}
        onConfirm={toSpace}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
