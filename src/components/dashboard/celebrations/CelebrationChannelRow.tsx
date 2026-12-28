"use client";

import { CelebrationTestMenu } from "@/components/dashboard/celebrations/CelebrationTestMenu";
import { SelectField } from "@/components/dashboard/ui/forms";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CELEBRATION_COPY as COPY, CELEBRATION_KIND } from "@/constants/celebrationPosts";
import { useChooseSpace } from "@/hooks/celebrations/useChooseSpace";
import type { CelebrationChannel, CelebrationSpace } from "@/types/celebrationPosts";

interface CelebrationChannelRowProps {
  channel: CelebrationChannel;
  spaces: CelebrationSpace[];
  canSend: boolean;
  /** WebTrak may add itself to a space that is chosen. */
  canAdd: boolean;
}

/** One kind of post: what it says, the space it goes to, and whether it is on. */
export function CelebrationChannelRow({ channel, spaces, canSend, canAdd }: CelebrationChannelRowProps) {
  const { save, choose, options, chosenName, question } = useChooseSpace(channel, spaces, canAdd);
  const kind = CELEBRATION_KIND[channel.kind];
  return (
    <li className="grid gap-x-6 gap-y-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_16rem_auto] md:items-center">
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-sm font-medium text-wt-text">{kind.channel}<WtStatusBadge tone={channel.enabled ? "success" : "neutral"}>{channel.enabled ? COPY.on : COPY.off}</WtStatusBadge></h3>
        <p className="mt-0.5 text-sm text-wt-text-muted">{kind.hint}</p>
      </div>
      <SelectField
        label={COPY.space}
        value={channel.space ?? ""}
        options={options}
        placeholder={COPY.spacePlaceholder}
        disabled={save.isPending || spaces.length === 0}
        clearSelectionOnEmptyInput={false}
        onChange={choose}
      />
      <div className="flex items-center gap-1 md:justify-end md:self-end">
        <Button variant="outline" className="min-w-20" disabled={save.isPending || (!channel.enabled && (!canSend || !channel.space))} onClick={() => save.mutate({ ...channel, enabled: !channel.enabled })}>
          {channel.enabled ? COPY.turnOff : COPY.turnOn}
        </Button>
        <CelebrationTestMenu kind={channel.kind} spaceName={chosenName} canSend={canSend} />
      </div>
      <ConfirmDialog {...question} />
    </li>
  );
}
