"use client";

import { PulseScoringForm } from "@/components/dashboard/pulse/scoring/PulseScoringForm";
import { SETTINGS_COPY } from "@/constants/settings";
import { SettingsSection } from "./SettingsSection";

/** Settings → Pulse scoring (HR / Admin). The same editor lives in Pulse →
 *  Scoring; both read and write one set of settings. */
export function PulseScoreSettingsSection() {
  return (
    <SettingsSection id="scoring" title="Pulse scoring" description="How monthly review ratings become a final score." meta={SETTINGS_COPY.adminOnly}>
      <div className="p-4"><PulseScoringForm /></div>
    </SettingsSection>
  );
}
