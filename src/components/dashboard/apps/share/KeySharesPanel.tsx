"use client";

import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { SHARE_COPY as COPY, SHARE_STATUS } from "@/constants/keyShare";
import { useCancelKeyShare, useKeyShares } from "@/hooks/apps/useKeyShares";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

/** Who this key was shared with, and what became of each link. */
export function KeySharesPanel({ appId }: { appId: number }) {
  const shares = useKeyShares(appId);
  const cancel = useCancelKeyShare(appId);
  const handleCancel = (shareId: number) =>
    cancel.mutate(shareId, {
      onSuccess: () => showSuccessToast(COPY.cancelled),
      onError: () => showErrorToast(COPY.cancelFailed),
    });

  if (shares.isLoading) return <TableRowsSkeleton rows={3} columns={2} />;
  return (
    <div className="rounded-xl border border-wt-border bg-wt-surface-1 px-4">
      {shares.isError ? (
        <div className="flex items-center justify-between gap-3 py-4 text-sm text-wt-text-muted">
          {COPY.historyError}
          <Button variant="outline" onClick={() => void shares.refetch()}>{COPY.retry}</Button>
        </div>
      ) : !shares.data?.length ? (
        <p className="py-4 text-sm text-wt-text-muted">{COPY.historyEmpty}</p>
      ) : (
        <ul className="divide-y divide-wt-border">
          {shares.data.map((share) => (
            <li key={share.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0 text-sm">
                <p className="font-medium text-wt-text [overflow-wrap:anywhere]">
                  {share.recipient_name} <span className="font-normal text-wt-text-muted">{share.recipient_email}</span>
                </p>
                <p className="mt-0.5 text-wt-text-muted">{COPY.sentOn(formatApiDateTimeDisplay(share.created_at), share.shared_by ?? COPY.unknownSender)}</p>
                {share.opened_at ? (
                  <p className="text-wt-text-muted">{COPY.collectedOn(formatApiDateTimeDisplay(share.opened_at), share.opened_ip ?? COPY.unknownIp)}</p>
                ) : null}
                {share.status === "waiting" ? <p className="text-wt-text-muted">{COPY.worksUntil(formatApiDateTimeDisplay(share.expires_at))}</p> : null}
              </div>
              <div className="flex items-center gap-2">
                <WtStatusBadge tone={SHARE_STATUS[share.status].tone}>{SHARE_STATUS[share.status].label}</WtStatusBadge>
                {share.status === "waiting" ? (
                  <Button variant="outline" size="sm" disabled={cancel.isPending} onClick={() => handleCancel(share.id)}>{COPY.cancel}</Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
