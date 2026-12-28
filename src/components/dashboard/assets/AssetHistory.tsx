"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { useState } from "react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { ActivityTimeline } from "@/components/dashboard/ui/ActivityTimeline";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { ASSET_COPY, ASSET_DETAIL_COPY as COPY } from "@/constants/assets";
import { hrmsService } from "@/services/hrms.service";
import type { AssetAssignmentHistoryItem } from "@/types/asset";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

function HistoryDetail({ item }: { item: AssetAssignmentHistoryItem }) {
  return (
    <>
      <p>{COPY.assignedBy(formatApiDateTimeDisplay(item.assigned_at), item.assigned_by_email)}</p>
      {item.condition_on_assign ? <p>{COPY.conditionOut(item.condition_on_assign)}</p> : null}
      {item.returned_at ? <p>{COPY.returnedTo(formatApiDateTimeDisplay(item.returned_at), item.returned_by_email)}</p> : null}
      {item.condition_on_return ? <p>{COPY.conditionBack(item.condition_on_return)}</p> : null}
      {item.notes ? <p>{item.notes}</p> : null}
    </>
  );
}

/** Everyone who had this asset. Only for people who manage assets. */
export function AssetHistory({ assetId }: { assetId: number }) {
  // Counts up when "Try again" is pressed, so the request runs once more.
  const [attempt, setAttempt] = useState(0);
  const load = useLoad(() => hrmsService.getAssetHistory(assetId), [assetId, attempt]);
  const items = load.data?.data ?? [];
  return (
    <section className="mt-6 border-t border-wt-border pt-4">
      <h3 className="mb-3 text-sm font-semibold text-wt-text">{COPY.history}</h3>
      {load.status === "loading" ? (
        <FormFieldsSkeleton rows={2} />
      ) : load.status === "error" ? (
        <EmptyState variant="inline" title={COPY.historyFailed} action={<Button variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>{ASSET_COPY.retry}</Button>} />
      ) : items.length === 0 ? (
        <p className="text-sm text-wt-text-muted">{COPY.neverAssigned}</p>
      ) : (
        <ActivityTimeline
          label={COPY.history}
          entries={items.map((item) => ({
            id: String(item.id),
            title: <span className="inline-flex items-center gap-2"><PersonFace name={item.name} who={personKey({ email: item.email })} size="xs" />{item.name}{item.returned_at ? null : <WtStatusBadge tone="info">{COPY.hasIt}</WtStatusBadge>}</span>,
            detail: <HistoryDetail item={item} />,
            tone: item.returned_at ? "default" : "info",
          }))}
        />
      )}
    </section>
  );
}
