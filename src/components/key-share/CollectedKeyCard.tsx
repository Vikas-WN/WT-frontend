"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COLLECT_COPY as COPY } from "@/constants/keyShare";
import { useCopyText } from "@/hooks/useCopyText";
import type { CollectedKey } from "@/types/keyShare";

/** The key, shown once and hidden until asked for, so it is not on screen by accident. */
export function CollectedKeyCard({ collected }: { collected: CollectedKey }) {
  // UI-only: whether the key is readable on screen.
  const [visible, setVisible] = useState(false);
  const { copied, copy } = useCopyText(COPY.copyFailed);
  return (
    <div className="px-6 pb-7 pt-7 sm:px-8">
      <span className="wt-pop grid size-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-600" aria-hidden>
        <Check className="size-7" strokeWidth={2.5} />
      </span>
      <h1 className="wt-fade-up mt-4 text-xl font-semibold text-wt-text [overflow-wrap:anywhere]">{COPY.title(collected.app_name)}</h1>
      <p className="mt-1 text-sm text-wt-text-muted">{COPY.readyDetail}</p>

      <div className="mt-5 rounded-2xl border border-wt-border bg-wt-surface-2 p-4">
        <code aria-label={COPY.readyTitle} className="block min-h-16 break-all font-mono text-sm leading-relaxed text-wt-text">
          {visible ? collected.full_key : COPY.hidden}
        </code>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" variant="brand" onClick={() => copy(collected.full_key)}>
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? COPY.copied : COPY.copy}
          </Button>
          <Button type="button" variant="outline" onClick={() => setVisible((now) => !now)}>
            {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            {visible ? COPY.hide : COPY.show}
          </Button>
        </div>
      </div>

      <p className="mt-5 text-sm text-wt-text">{COPY.usage}</p>
      <code className="mt-1.5 block rounded-xl bg-wt-surface-2 px-3 py-2 font-mono text-xs text-wt-text">{COPY.usageHeader}</code>
      <p className="mt-3 text-sm text-wt-text-muted">
        {COPY.limitRate(collected.rate_limit_per_minute)}{" "}
        {collected.allowed_ips.length > 0 ? COPY.limitIps(collected.allowed_ips.join(", ")) : null}
      </p>
    </div>
  );
}
