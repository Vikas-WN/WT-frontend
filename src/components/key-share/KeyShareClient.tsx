"use client";

import { Clock } from "lucide-react";
import { CollectedKeyCard } from "@/components/key-share/CollectedKeyCard";
import { CollectKeyForm } from "@/components/key-share/CollectKeyForm";
import { PublicCardShell } from "@/components/shared/PublicCardShell";
import { Button } from "@/components/ui/button";
import { COLLECT_COPY as COPY } from "@/constants/keyShare";
import { useKeyCollect } from "@/hooks/key-share/useKeyCollect";

function KeyShareFlow() {
  const page = useKeyCollect();

  // First: once collected, the link itself is "gone".
  if (page.collected) return <CollectedKeyCard collected={page.collected} />;
  if (page.gone) {
    return (
      <div className="flex flex-col items-center px-6 py-10 text-center">
        <span className="wt-pop grid size-14 place-items-center rounded-full bg-amber-500/15 text-amber-600" aria-hidden>
          <Clock className="size-7" />
        </span>
        <h1 className="mt-5 text-xl font-semibold text-wt-text">{COPY.goneTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-wt-text-muted">{COPY.goneDetail}</p>
      </div>
    );
  }
  if (page.share) return <CollectKeyForm page={page} share={page.share} />;
  if (page.loadFailed) {
    return (
      <div className="space-y-4 px-6 py-10 text-center">
        <p className="text-sm text-wt-text-muted">{COPY.loadError}</p>
        <Button variant="outline" onClick={page.retry}>{COPY.retry}</Button>
      </div>
    );
  }
  return <div className="h-96 animate-pulse bg-wt-surface-2" aria-busy />;
}

/** Public page behind the link in the "Collect your WebTrak API key" email. */
export function KeyShareClient() {
  return (
    <PublicCardShell className="max-w-xl">
      <KeyShareFlow />
    </PublicCardShell>
  );
}
