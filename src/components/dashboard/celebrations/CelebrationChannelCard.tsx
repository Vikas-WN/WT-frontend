"use client";

import Image from "next/image";

import { CelebrationTestButtons } from "@/components/dashboard/celebrations/CelebrationTestButtons";
import { SelectField } from "@/components/dashboard/ui/forms";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CELEBRATION_COPY as COPY, CELEBRATION_KIND } from "@/constants/celebrationPosts";
import { useChooseSpace } from "@/hooks/celebrations/useChooseSpace";
import type { CelebrationChannel, CelebrationSpace } from "@/types/celebrationPosts";

interface CelebrationChannelCardProps {
  channel: CelebrationChannel;
  spaces: CelebrationSpace[];
  canSend: boolean;
  /** WebTrak may add itself to a space that is chosen. */
  canAdd: boolean;
}

/** One kind of post: the space it goes to, and whether it is on. */
export function CelebrationChannelCard({ channel, spaces, canSend, canAdd }: CelebrationChannelCardProps) {
  const { save, choose, options, chosenName, question } = useChooseSpace(channel, spaces, canAdd);
  const kind = CELEBRATION_KIND[channel.kind];
  return (
    <section className="flex overflow-hidden rounded-2xl md:flex-col border border-wt-border bg-wt-surface-1">
      <Image src={kind.image} alt="" width={480} height={360} unoptimized className="m-4 mr-0 aspect-[4/3] w-24 self-start rounded-xl object-cover md:m-0 md:w-full md:rounded-none" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-wt-text">{kind.channel}</h2>
          <WtStatusBadge tone={channel.enabled ? "success" : "neutral"}>{channel.enabled ? COPY.on : COPY.off}</WtStatusBadge>
        </div>
        <p className="flex-1 text-xs leading-relaxed text-wt-text-muted">{kind.hint}</p>
        <SelectField
          label={COPY.space}
          value={channel.space ?? ""}
          options={options}
          placeholder={COPY.spacePlaceholder}
          disabled={save.isPending || spaces.length === 0}
          clearSelectionOnEmptyInput={false}
          onChange={choose}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={channel.enabled ? "outline" : "brand"}
            disabled={save.isPending || (!channel.enabled && (!canSend || !channel.space))}
            onClick={() => save.mutate({ ...channel, enabled: !channel.enabled })}
          >
            {channel.enabled ? COPY.turnOff : COPY.turnOn}
          </Button>
          <CelebrationTestButtons kind={channel.kind} spaceName={chosenName} canSend={canSend} />
        </div>
      </div>
      <ConfirmDialog {...question} />
    </section>
  );
}
