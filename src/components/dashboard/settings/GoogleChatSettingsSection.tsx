"use client";

import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { GOOGLE_CHAT_COPY as COPY } from "@/constants/googleChat";
import { useGoogleChatStatus } from "@/hooks/integrations/useGoogleChatStatus";

/** Whether this person uses WebTrak in Google Chat, and how to start. Hidden until an administrator has set the app up. */
export function GoogleChatSettingsSection() {
  const status = useGoogleChatStatus().data;
  if (!status?.enabled) return null;
  return (
    <section className="rounded-3xl border border-wt-border bg-wt-surface-1 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-wt-text">{COPY.title}</h2>
        <WtStatusBadge tone={status.connected ? "success" : "neutral"}>{status.connected ? COPY.connected : COPY.notConnected}</WtStatusBadge>
      </div>
      <p className="mt-1 text-sm text-wt-text-muted">{COPY.description}</p>
      <p className="mt-3 text-sm text-wt-text">{status.connected ? COPY.connectedHint : COPY.notConnectedHint}</p>
    </section>
  );
}
