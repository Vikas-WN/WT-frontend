"use client";

import type { ReactNode } from "react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { REPORT_COPY as COPY } from "@/constants/reports";

type QueryLike<T> = { data: T | undefined; isPending: boolean; isError: boolean; refetch: () => unknown };

const placeholders = (labels: readonly string[]) => labels.map((label) => ({ id: label, label, value: "" }));

/** Loading (in the shape of a report), failed, or the report itself. Old figures stay while new ones load. */
export function ReportState<T>({ query, figures, children }: { query: QueryLike<T>; /** Labels of the summary strip, shown while it loads. */ figures?: readonly string[]; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) return children(query.data);
  if (query.isError) {
    return <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />;
  }
  return (
    <div className="space-y-4" aria-busy>
      {figures ? <SummaryStrip label={COPY.view} items={placeholders(figures)} loading /> : null}
      <div className="wt-list-workspace"><TableRowsSkeleton rows={8} columns={4} /></div>
    </div>
  );
}
