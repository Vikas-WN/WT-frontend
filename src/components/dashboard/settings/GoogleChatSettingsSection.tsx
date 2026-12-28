"use client";

import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { GOOGLE_CHAT_COPY as COPY } from "@/constants/googleChat";
import { useGoogleChatStatus } from "@/hooks/integrations/useGoogleChatStatus";
import { SettingsSection } from "./SettingsSection";

/** Whether this person uses WebTrak in Google Chat, and how to start. Hidden until an administrator has set the app up. */
export function GoogleChatSettingsSection() {
  const status = useGoogleChatStatus().data;
  if (!status?.enabled) return null;
  return (
    <SettingsSection id="chat" title={COPY.title} description={COPY.description} meta={<WtStatusBadge tone={status.connected ? "success" : "neutral"}>{status.connected ? COPY.connected : COPY.notConnected}</WtStatusBadge>}>
      <p className="px-4 py-3 text-sm text-wt-text">{status.connected ? COPY.connectedHint : COPY.notConnectedHint}</p>
    </SettingsSection>
  );
}
