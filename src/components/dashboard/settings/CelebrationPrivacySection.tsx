"use client";

import { PrivacyCheckbox } from "@/components/dashboard/settings/PrivacyCheckbox";
import { CELEBRATION_PRIVACY_COPY as COPY } from "@/constants/celebrationPosts";

export function CelebrationPrivacySection() {
  return (
    <section id="settings-celebrations" className="rounded-3xl border border-wt-border bg-wt-surface-1 p-5 shadow-sm dark:bg-wt-surface-2 dark:shadow-none sm:p-6">
      <h2 className="text-sm font-semibold text-wt-text">{COPY.title}</h2>
      <p className="mt-1 mb-4 text-xs text-wt-text-muted">{COPY.description}</p>
      <div className="space-y-3">
        <PrivacyCheckbox name="celebrate_in_chat" title={COPY.celebrate} hint={COPY.celebrateHint} />
        <PrivacyCheckbox name="share_phone" title={COPY.phone} hint={COPY.phoneHint} />
        <PrivacyCheckbox name="show_away_in_chat" title={COPY.away} hint={COPY.awayHint} />
      </div>
    </section>
  );
}
