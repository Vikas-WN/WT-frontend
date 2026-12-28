"use client";

import { CollectedKeyCard } from "@/components/key-share/CollectedKeyCard";
import { CollectKeyForm } from "@/components/key-share/CollectKeyForm";
import { PublicCardShell } from "@/components/shared/PublicCardShell";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { COLLECT_COPY as COPY } from "@/constants/keyShare";
import { useKeyCollect } from "@/hooks/key-share/useKeyCollect";

function KeyShareFlow() {
  const page = useKeyCollect();

  // First: once collected, the link itself is "gone".
  if (page.collected) return <CollectedKeyCard collected={page.collected} />;
  if (page.gone) {
    return (
      <div className="p-5 sm:p-6">
        <h1 className="text-xl font-semibold text-wt-text">{COPY.goneTitle}</h1>
        <p className="mt-1.5 text-sm text-wt-text-muted">{COPY.goneDetail}</p>
      </div>
    );
  }
  if (page.share) return <CollectKeyForm page={page} share={page.share} />;
  if (page.loadFailed) {
    return (
      <div className="space-y-4 p-5 sm:p-6">
        <p className="text-sm text-wt-text-muted">{COPY.loadError}</p>
        <Button variant="outline" onClick={page.retry}>{COPY.retry}</Button>
      </div>
    );
  }
  return <div className="p-5 sm:p-6" aria-busy="true"><FormFieldsSkeleton rows={4} /></div>;
}

/** Public page behind the link in the "Collect your WebTrak API key" email. */
export function KeyShareClient() {
  return (
    <PublicCardShell className="max-w-xl">
      <KeyShareFlow />
    </PublicCardShell>
  );
}
