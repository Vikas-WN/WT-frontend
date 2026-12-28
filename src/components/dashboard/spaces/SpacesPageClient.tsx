"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { CreateSpaceDialog } from "@/components/dashboard/spaces/CreateSpaceDialog";
import { SpaceTile } from "@/components/dashboard/spaces/SpaceTile";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";

import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { SPACES_COPY as COPY } from "@/constants/spaces";
import { useSpaceList } from "@/hooks/spaces/useSpaces";

/** The spaces I am in, and for a manager the way to create one. */
export function SpacesPageClient() {
  const list = useSpaceList();
  // UI state: the dialog to create a space.
  const [creating, setCreating] = useState(false);
  const spaces = list.data?.spaces ?? [];
  const choices = list.data?.can_create ?? [];
  const create = choices.length > 0 ? <Button variant="brand" onClick={() => setCreating(true)}><Plus aria-hidden /> {COPY.create}</Button> : null;

  function body() {
    if (list.isPending) return <TableRowsSkeleton rows={3} />;
    if (list.isError) return <EmptyState className="border-0" title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void list.refetch()}>{COPY.retry}</Button>} />;
    if (!list.data.enabled) return <EmptyState className="border-0" title={COPY.off} description={COPY.offHint} />;
    if (spaces.length > 0) {
      return (
        <ul className="grid gap-3">
          {spaces.map((space) => <li key={space.key}><SpaceTile space={space} /></li>)}
        </ul>
      );
    }
    return create
      ? <EmptyState className="border-0" title={COPY.emptyManager} description={COPY.emptyManagerHint} action={create} />
      : <EmptyState className="border-0" title={COPY.empty} description={COPY.emptyHint} />;
  }

  return (
    <DashboardPageShell>
      <section data-page-hero className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-2xl font-semibold tracking-tight text-wt-text">{COPY.title}</h1>
          <p className="mt-1 text-sm text-wt-text-muted">Open a project board to see its tickets and team.</p></div>
          {spaces.length > 0 ? create : null}
        </header>
        {body()}
      </section>
      {creating ? <CreateSpaceDialog choices={choices} onClose={() => setCreating(false)} /> : null}
    </DashboardPageShell>
  );
}
