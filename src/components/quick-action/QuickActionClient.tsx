"use client";

import { giveFeedback } from "@/lib/feedback";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { QuickActionCard } from "@/components/quick-action/QuickActionCard";
import { QuickActionResult, type ResultKind } from "@/components/quick-action/QuickActionResult";
import { FormFieldsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { PublicCardShell } from "@/components/shared/PublicCardShell";
import { Button } from "@/components/ui/button";
import { QUICK_ACTION_COPY as COPY } from "@/constants/quickAction";
import { quickActionService } from "@/services/quickAction.service";
import type { QuickActionDecision } from "@/types/quickAction";

function QuickActionFlow({ token }: { token: string }) {
  const preview = useQuery({
    queryKey: ["quick-action", token],
    queryFn: async () => (await quickActionService.preview(token)).data ?? null,
    staleTime: Infinity,
    retry: false,
  });
  // UI-only: the outcome once the person has decided, or the error from trying.
  const [outcome, setOutcome] = useState<ResultKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const decide = useMutation({
    mutationFn: ({ action, message }: { action: QuickActionDecision; message?: string }) =>
      quickActionService.decide(token, action, message),
    onSuccess: (_res, { action }) => {
      giveFeedback(action === "APPROVED" ? "approve" : "reject");
      setOutcome(action === "APPROVED" ? "approved" : "rejected");
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 410) return setOutcome("expired");
      // The backend words these for people ("This request has already been approved."), so show them as they are.
      setError(err instanceof ApiError && err.message ? err.message : COPY.loadError);
    },
  });

  if (outcome) return <QuickActionResult kind={outcome} />;
  if (preview.isLoading) return <div role="status" aria-label={COPY.loading} aria-busy className="p-6"><FormFieldsSkeleton rows={3} /></div>;
  if (preview.isError) {
    return (
      <div className="px-6 py-8 text-center" role="alert">
        <h1 className="text-lg font-semibold text-wt-text">{COPY.loadErrorTitle}</h1>
        <p className="mt-1 text-sm text-wt-text-muted">{COPY.loadErrorHint}</p>
        <Button className="mt-5" variant="outline" onClick={() => preview.refetch()}>{COPY.retry}</Button>
      </div>
    );
  }
  const data = preview.data;
  if (!data || data.state === "expired") return <QuickActionResult kind="expired" />;
  if (data.state === "decided") return <QuickActionResult kind="decided" />;

  return (
    <>
      <QuickActionCard preview={data} busy={decide.isPending} onDecide={(action, message) => { setError(null); decide.mutate({ action, message }); }} />
      {error ? <p role="alert" className="border-t border-wt-border bg-wt-danger-soft px-6 py-3 text-sm text-wt-danger">{error}</p> : null}
    </>
  );
}

/** Public confirm page behind the "Review & decide" button in approval emails. */
export function QuickActionClient({ token }: { token: string }) {
  return (
    <PublicCardShell>
      <QuickActionFlow token={token} />
    </PublicCardShell>
  );
}
