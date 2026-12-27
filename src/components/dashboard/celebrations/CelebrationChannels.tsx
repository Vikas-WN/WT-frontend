"use client";

import { CelebrationChannelCard } from "@/components/dashboard/celebrations/CelebrationChannelCard";
import { CelebrationOtherSpaces } from "@/components/dashboard/celebrations/CelebrationOtherSpaces";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY as COPY } from "@/constants/celebrationPosts";
import { useCelebrationChannels } from "@/hooks/celebrations/useCelebrationPosts";

/** HR's part: which Google Chat space gets which post. */
export function CelebrationChannels() {
  const settings = useCelebrationChannels(true);
  if (settings.isLoading) return <SectionLoading />;
  if (!settings.data) {
    return <EmptyState variant="inline" title={COPY.loadFailed} action={<Button variant="outline" size="sm" onClick={() => void settings.refetch()}>{COPY.retry}</Button>} />;
  }
  const { can_send: canSend, channels, spaces: all, own_spaces: ownSpaces } = settings.data;
  const spaces = all.filter((one) => one.joined);
  const options = spaces.map((one) => ({ value: one.space, label: one.allows_outsiders ? COPY.outsiders(one.name) : one.name }));
  const problem = canSend ? (spaces.length === 0 ? COPY.noSpaces : null) : COPY.noKey;
  return (
    <div className="space-y-4">
      {problem ? <EmptyState variant="inline" title={problem} /> : null}
      <div className="grid gap-4 md:grid-cols-3">
        {channels.map((channel) => (
          <CelebrationChannelCard key={channel.kind} channel={channel} spaces={options} canSend={canSend} />
        ))}
      </div>
      <CelebrationOtherSpaces spaces={all.filter((one) => !one.joined)} ownSpaces={ownSpaces} />
    </div>
  );
}
