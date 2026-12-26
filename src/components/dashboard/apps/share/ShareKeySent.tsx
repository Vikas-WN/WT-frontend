"use client";

import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SHARE_COPY as COPY } from "@/constants/keyShare";
import { useCopyText } from "@/hooks/useCopyText";
import type { KeyShareCreated } from "@/types/keyShare";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

/** The access code, shown this once for the sender to pass on. */
export function ShareKeySent({ share }: { share: KeyShareCreated }) {
  const { copied, copy } = useCopyText(COPY.copyFailed);
  return (
    <div className="space-y-4">
      <div className="wt-fade-up rounded-2xl border border-wt-border bg-wt-surface-2 px-5 py-6 text-center">
        <p className="text-sm font-medium text-wt-text-muted">{COPY.codeLabel}</p>
        <p className="mt-1.5 select-all font-mono text-3xl font-semibold tracking-[0.12em] text-wt-text">{share.access_code}</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => copy(share.access_code)}>
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? COPY.copied : COPY.copyCode}
        </Button>
      </div>
      <p className="text-sm text-wt-text">{COPY.codeHint(share.recipient_name)}</p>
      <p className="text-sm text-wt-text-muted">
        {COPY.worksUntil(formatApiDateTimeDisplay(share.expires_at))}. {COPY.tellYou}
      </p>
      {share.sent_to_test_inbox ? (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-wt-text">{COPY.testInbox}</p>
      ) : null}
    </div>
  );
}
