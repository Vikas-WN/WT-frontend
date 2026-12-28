import type { ReactNode } from "react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { LEARNING_COPY } from "@/constants/learning";

interface TabPaneProps {
  title: string;
  description?: string;
  action?: ReactNode;
  /** The query behind the pane: it shows its own loading and failure. */
  query?: { isLoading: boolean; isError: boolean; refetch: () => unknown };
  children: ReactNode;
}

/** One pane of a training's page: a heading with its action, then the content edge to edge. */
export function TabPane({ title, description, action, query, children }: TabPaneProps) {
  return (
    <section aria-label={title} className="wt-list-workspace">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-wt-border px-4 py-2.5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-wt-text">{title}</h2>
          {description ? <p className="text-sm text-wt-text-muted">{description}</p> : null}
        </div>
        {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
      </header>
      {query?.isLoading ? (
        <TableRowsSkeleton rows={4} columns={3} />
      ) : query?.isError ? (
        <EmptyState title={`Couldn't load the ${title.toLowerCase()}`} description="Try again in a moment." action={<Button type="button" variant="outline" onClick={() => void query.refetch()}>{LEARNING_COPY.retry}</Button>} />
      ) : (
        children
      )}
    </section>
  );
}
