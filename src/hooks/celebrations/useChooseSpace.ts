"use client";

import { useState } from "react";

import { CELEBRATION_COPY as COPY } from "@/constants/celebrationPosts";
import { useSaveChannel } from "@/hooks/celebrations/useCelebrationPosts";
import { useConnectGoogle } from "@/hooks/integrations/useGoogleAccount";
import type { CelebrationChannel, CelebrationSpace } from "@/types/celebrationPosts";

/** Choosing where a kind of post goes. A space WebTrak isn't in yet needs a yes first, because everyone there sees it join. */
export function useChooseSpace(channel: CelebrationChannel, spaces: CelebrationSpace[], canAdd: boolean) {
  const save = useSaveChannel(channel);
  const connect = useConnectGoogle();
  // UI state: the space the open question is about.
  const [asking, setAsking] = useState<CelebrationSpace | null>(null);
  const close = () => setAsking(null);

  const choose = (space: string) => {
    if (!space || space === channel.space) return;
    const chosen = spaces.find((one) => one.space === space);
    if (chosen && !chosen.joined && !chosen.allows_outsiders) return setAsking(chosen);
    save.mutate({ ...channel, space });
  };
  const add = () => asking && save.mutate({ ...channel, space: asking.space, add_webtrak: true }, { onSettled: close });
  const name = asking?.name ?? "";

  return {
    save,
    choose,
    options: spaces.map((one) => ({ value: one.space, label: one.allows_outsiders ? COPY.outsiders(one.name) : one.name })),
    chosenName: spaces.find((one) => one.space === channel.space)?.name ?? null,
    question: {
      open: asking !== null,
      title: canAdd ? COPY.addTitle(name) : COPY.allowTitle(name),
      description: canAdd ? COPY.addText : COPY.allowText,
      confirmLabel: canAdd ? COPY.addConfirm : COPY.allowConfirm,
      loading: save.isPending || connect.isPending,
      onConfirm: canAdd ? add : () => connect.mutate(),
      onCancel: close,
    },
  };
}
