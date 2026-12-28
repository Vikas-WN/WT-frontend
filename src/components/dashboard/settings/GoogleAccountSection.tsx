"use client";

import { useState } from "react";
import { Check } from "lucide-react";

import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { GOOGLE_ACCOUNT_COPY as COPY } from "@/constants/googleAccount";
import { SettingsSection } from "./SettingsSection";
import { useConnectGoogle, useDisconnectGoogle, useGoogleAccount } from "@/hooks/integrations/useGoogleAccount";

/** The person's own permission for WebTrak to use their Google account. Hidden until an administrator has set it up. */
export function GoogleAccountSection() {
  const status = useGoogleAccount().data;
  const connect = useConnectGoogle();
  const disconnect = useDisconnectGoogle();
  // Only whether the question is open; nothing from the server is kept here.
  const [asking, setAsking] = useState(false);
  if (!status?.available) return null;
  const parts = [
    { label: COPY.drive, on: status.drive },
    { label: COPY.chat, on: status.chat },
    { label: COPY.spaces, on: status.spaces },
    { label: COPY.addApp, on: status.add_app },
    { label: COPY.calendar, on: status.calendar },
    { label: COPY.todos, on: status.todos },
    { label: COPY.writeChat, on: status.write_chat },
    { label: COPY.email, on: status.email },
  ];
  const connected = parts.some((part) => part.on);
  const connectLabel = connected ? COPY.connectMore : COPY.connect;
  const confirm = () => disconnect.mutate(undefined, { onSettled: () => setAsking(false) });

  return (
    <SettingsSection id="google" title={COPY.title} description={COPY.description} meta={<WtStatusBadge tone={connected ? "success" : "neutral"}>{connected ? COPY.connected : COPY.notConnected}</WtStatusBadge>}>
      <ul className="space-y-1.5 px-4 py-3 text-sm text-wt-text">
        {COPY.facts.map((fact) => (
          <li key={fact} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-wt-text-faint" aria-hidden /><span className="max-w-[76ch]">{fact}</span></li>
        ))}
      </ul>
      {connected ? (
        <dl className="grid gap-x-8 px-4 py-2 text-sm sm:grid-cols-2">
          {parts.map((part) => (
            <div key={part.label} className="flex justify-between gap-3 py-1">
              <dt className="text-wt-text-muted">{part.label}</dt>
              <dd className="text-wt-text">{part.on ? COPY.allowed : COPY.notAllowed}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="flex flex-wrap gap-2 px-4 py-3">
        {status.complete ? null : (
          <Button variant="outline" disabled={connect.isPending} onClick={() => connect.mutate()}>{connect.isPending ? COPY.connecting : connectLabel}</Button>
        )}
        {connected ? <Button variant="ghost" onClick={() => setAsking(true)}>{COPY.disconnect}</Button> : null}
      </div>
      <ConfirmDialog open={asking} tone="danger" title={COPY.confirmTitle} description={COPY.confirmText} confirmLabel={COPY.disconnect} loading={disconnect.isPending} onConfirm={confirm} onCancel={() => setAsking(false)} />
    </SettingsSection>
  );
}
