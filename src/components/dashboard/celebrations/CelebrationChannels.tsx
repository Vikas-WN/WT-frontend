"use client";

import Link from "next/link";

import { CelebrationChannelCard } from "@/components/dashboard/celebrations/CelebrationChannelCard";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY as COPY } from "@/constants/celebrationPosts";
import { GOOGLE_ACCOUNT_SETTINGS_HREF } from "@/constants/googleAccount";
import { useCelebrationChannels } from "@/hooks/celebrations/useCelebrationPosts";

/** HR's part: which Google Chat space gets which post. */
export function CelebrationChannels() {
  const settings = useCelebrationChannels(true);
  if (settings.isLoading) return <SectionLoading />;
  if (!settings.data) {
    return <EmptyState variant="inline" title={COPY.loadFailed} action={<Button variant="outline" size="sm" onClick={() => void settings.refetch()}>{COPY.retry}</Button>} />;
  }
  const { can_send: canSend, channels, spaces, own_spaces: ownSpaces, can_add: canAdd } = settings.data;
  const problem = canSend ? (spaces.length === 0 ? COPY.noSpaces : null) : COPY.noKey;
  return (
    <div className="space-y-4">
      {problem ? <EmptyState variant="inline" title={problem} /> : null}
      <div className="grid gap-4 md:grid-cols-3">
        {channels.map((channel) => (
          <CelebrationChannelCard key={channel.kind} channel={channel} spaces={spaces} canSend={canSend} canAdd={canAdd} />
        ))}
      </div>
      {ownSpaces === "CONNECT" ? (
        <p className="text-xs text-wt-text-muted">
          {COPY.connectHint} <Link href={GOOGLE_ACCOUNT_SETTINGS_HREF} className="font-medium text-wt-brand hover:underline">{COPY.connect}</Link>
        </p>
      ) : null}
    </div>
  );
}
