import type { ReactNode } from "react";

import { OpportunityList } from "@/components/dashboard/clients/OpportunityList";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { OPPORTUNITIES_COPY as COPY } from "@/constants/projectRecord";
import type { OpportunityRecord } from "@/types/opportunity";

/** The opportunities part of a project or a client, with every state it can be in. */
export function OpportunitiesSection({ items, hasClient, noClient, none, integrationOff, loading, refreshing, failed, count, onRefresh }: {
  items: readonly OpportunityRecord[];
  /** Whether WK Business knows this client at all. */
  hasClient: boolean;
  noClient: string;
  none: string;
  integrationOff: boolean;
  loading: boolean;
  refreshing: boolean;
  failed: boolean;
  count: string;
  onRefresh: () => void;
}) {
  let body: ReactNode;
  if (!hasClient) body = <EmptyState variant="inline" title={noClient} />;
  else if (loading) body = <div role="status" aria-label={COPY.loading} className="space-y-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>;
  else if (integrationOff) body = <EmptyState variant="inline" title={COPY.integrationOff} />;
  else if (failed) body = <EmptyState variant="inline" title={COPY.failed} action={<Button type="button" variant="outline" size="sm" onClick={onRefresh}>{COPY.retry}</Button>} />;
  else if (!items.length) body = <EmptyState variant="inline" title={none} />;
  else body = <OpportunityList items={items} />;

  return (
    <section aria-label={COPY.title}>
      <div className="mb-2 flex min-h-8 items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-wt-text">{COPY.title}</h3>
        {hasClient ? (
          <div className="flex items-center gap-2 text-xs tabular-nums text-wt-text-muted">
            {loading || failed ? null : count}
            <RefreshIconButton onClick={onRefresh} loading={refreshing} label={COPY.refresh} />
          </div>
        ) : null}
      </div>
      {body}
    </section>
  );
}
