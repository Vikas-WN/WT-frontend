"use client";

import { useState } from "react";
import { Check } from "lucide-react";

import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { GOOGLE_ACCOUNT_COPY as COPY } from "@/constants/googleAccount";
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
    <section id="settings-google" className="scroll-mt-24 rounded-3xl border border-wt-border bg-wt-surface-1 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-wt-text">{COPY.title}</h2>
        <WtStatusBadge tone={connected ? "success" : "neutral"}>{connected ? COPY.connected : COPY.notConnected}</WtStatusBadge>
      </div>
      <p className="mt-1 text-sm text-wt-text-muted">{COPY.description}</p>
      <ul className="mt-4 space-y-2 text-sm text-wt-text">
        {COPY.facts.map((fact) => (
          <li key={fact} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-wt-brand" aria-hidden />{fact}</li>
        ))}
      </ul>
      {connected ? (
        <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {parts.map((part) => (
            <div key={part.label} className="flex justify-between gap-3 border-t border-wt-border py-2">
              <dt className="text-wt-text-muted">{part.label}</dt>
              <dd className="text-wt-text">{part.on ? COPY.allowed : COPY.notAllowed}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {status.complete ? null : (
          <Button disabled={connect.isPending} onClick={() => connect.mutate()}>{connect.isPending ? COPY.connecting : connectLabel}</Button>
        )}
        {connected ? <Button variant="outline" onClick={() => setAsking(true)}>{COPY.disconnect}</Button> : null}
      </div>
      <ConfirmDialog open={asking} tone="danger" title={COPY.confirmTitle} description={COPY.confirmText} confirmLabel={COPY.disconnect} loading={disconnect.isPending} onConfirm={confirm} onCancel={() => setAsking(false)} />
    </section>
  );
}
