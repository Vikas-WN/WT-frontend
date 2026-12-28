"use client";

import { PrivacyCheckbox } from "@/components/dashboard/settings/PrivacyCheckbox";
import { CELEBRATION_PRIVACY_COPY as COPY } from "@/constants/celebrationPosts";
import { SettingsSection } from "./SettingsSection";

export function CelebrationPrivacySection() {
  return (
    <SettingsSection id="celebrations" title={COPY.title} description={COPY.description}>
      <PrivacyCheckbox name="celebrate_in_chat" title={COPY.celebrate} hint={COPY.celebrateHint} />
      <PrivacyCheckbox name="share_phone" title={COPY.phone} hint={COPY.phoneHint} />
      <PrivacyCheckbox name="show_away_in_chat" title={COPY.away} hint={COPY.awayHint} />
    </SettingsSection>
  );
}
