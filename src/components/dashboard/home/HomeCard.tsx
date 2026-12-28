"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HOME_CARD_COPY } from "@/constants/homeCards";
import { cn } from "@/lib/utils";

const LINK_CLASS = "inline-flex min-h-6 shrink-0 cursor-pointer items-center rounded-sm text-xs font-medium text-wt-text-muted hover:text-wt-brand";

type HomeCardProps = {
  title: string;
  /** A quieter word right after the title, such as a count. */
  note?: ReactNode;
  /** The link at the right edge. */
  href?: string;
  cta?: string;
  /** Instead of `href`, for a card that opens a panel. */
  onAction?: () => void;
  /** Replaces the link (a filter, a button). */
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** One pane on Home: a title, one link, and the content straight on the pane. No box inside it. */
export function HomeCard({ title, note, href, cta, onAction, headerRight, children, className }: HomeCardProps) {
  return (
    <section aria-label={title} className={cn("wt-home-card flex min-w-0 flex-col p-4 @2xl:h-full", className)}>
      <div className="wt-home-card-heading flex min-h-8 flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="min-w-0 text-base font-semibold text-wt-text">
          {title}
          {note ? <span className="ml-2 font-normal tabular-nums text-wt-text-muted">{note}</span> : null}
        </h2>
        {headerRight ??
          (href ? (
            <Link href={href} className={LINK_CLASS}>{cta}</Link>
          ) : onAction ? (
            <button type="button" onClick={onAction} className={LINK_CLASS}>{cta}</button>
          ) : null)}
      </div>
      <div className="mt-1.5 flex flex-1 flex-col">{children}</div>
    </section>
  );
}

/** Rows on a pane, told apart by a hairline. */
export function CardList({ label, children }: { label?: string; children: ReactNode }) {
  return <ul aria-label={label} className="divide-y divide-wt-border">{children}</ul>;
}

export function CardEmpty({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm text-wt-text-muted">
      <p>{text}</p>
      {action}
    </div>
  );
}

export function CardError({ onRetry }: { onRetry: () => void }) {
  return <EmptyState variant="inline" title={HOME_CARD_COPY.loadFailed} action={<Button type="button" size="sm" variant="outline" onClick={onRetry}>{HOME_CARD_COPY.retry}</Button>} />;
}

/** Placeholder rows as tall as the real ones, so the page doesn't jump. */
export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="divide-y divide-wt-border" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-2.5">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </div>
  );
}

type QueryLike<T> = { data: T | undefined; isPending: boolean; isError: boolean; refetch: () => unknown };

/** Loading, failed or ready: the same three answers for every card. */
export function CardBody<T>({ query, rows, children }: { query: QueryLike<T>; rows?: number; children: (data: T) => ReactNode }) {
  if (query.isPending) return <CardSkeleton rows={rows} />;
  if (query.isError || query.data === undefined) return <CardError onRetry={() => void query.refetch()} />;
  return children(query.data);
}
