"use client";

import Link from "next/link";

import { CelebrationChannelRow } from "@/components/dashboard/celebrations/CelebrationChannelRow";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ManagementListCard } from "@/components/dashboard/ui/ManagementListCard";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY as COPY } from "@/constants/celebrationPosts";
import { GOOGLE_ACCOUNT_SETTINGS_HREF } from "@/constants/googleAccount";
import { useCelebrationChannels } from "@/hooks/celebrations/useCelebrationPosts";

function Channels() {
  const settings = useCelebrationChannels(true);
  if (settings.isLoading) return <FormFieldsSkeleton rows={3} />;
  if (!settings.data) {
    return <EmptyState variant="inline" title={COPY.loadFailed} action={<Button variant="outline" size="sm" onClick={() => void settings.refetch()}>{COPY.retry}</Button>} />;
  }
  const { can_send: canSend, channels, spaces, own_spaces: ownSpaces, can_add: canAdd } = settings.data;
  const problem = canSend ? (spaces.length === 0 ? COPY.noSpaces : null) : COPY.noKey;
  return (
    <>
      {problem ? <EmptyState variant="inline" title={problem} /> : null}
      <ul className="wt-flush divide-y divide-wt-border">
        {channels.map((channel) => <CelebrationChannelRow key={channel.kind} channel={channel} spaces={spaces} canSend={canSend} canAdd={canAdd} />)}
      </ul>
      {ownSpaces === "CONNECT" ? (
        <p className="wt-flush border-t border-wt-border px-4 py-2.5 text-xs text-wt-text-muted">
          {COPY.connectHint} <Link href={GOOGLE_ACCOUNT_SETTINGS_HREF} className="font-medium text-wt-brand hover:underline">{COPY.connect}</Link>
        </p>
      ) : null}
    </>
  );
}

/** HR's part: which Google Chat space gets which post. */
export function CelebrationChannels() {
  return <ManagementListCard embedded title={COPY.channelsTitle} description={COPY.channelsHint}><Channels /></ManagementListCard>;
}
