"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { CreateSpaceDialog } from "@/components/dashboard/spaces/CreateSpaceDialog";
import { SpaceTile } from "@/components/dashboard/spaces/SpaceTile";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { spaceHref } from "@/constants/routes";
import { SPACES_COPY as COPY } from "@/constants/spaces";
import { useAuth } from "@/context/AuthContext";
import { useSpaceList } from "@/hooks/spaces/useSpaces";
import { isClientAccount } from "@/utils/clientAccount";

/** With more spaces than this, a box to find one of them. */
const MANY = 6;

/** The spaces I am in, and for a manager the way to create one. */
export function SpacesPageClient() {
  const router = useRouter();
  const list = useSpaceList();
  const client = isClientAccount(useAuth().user?.roles);
  // Someone from a client with one space goes straight into it.
  const only = client && list.data?.spaces.length === 1 ? list.data.spaces[0].key : null;
  useEffect(() => { if (only) router.replace(spaceHref(only)); }, [only, router]);
  // UI state: the dialog to create a space.
  const [creating, setCreating] = useState(false);
  // The name typed to find a space.
  const [typed, setTyped] = useState("");
  const spaces = list.data?.spaces ?? [];
  const words = typed.trim().toLowerCase();
  const found = spaces.filter((space) => `${space.name} ${space.key} ${space.project_name}`.toLowerCase().includes(words));
  const choices = list.data?.can_create ?? [];
  const create = choices.length > 0 ? <Button variant="brand" onClick={() => setCreating(true)}><Plus aria-hidden /> {COPY.create}</Button> : null;

  function body() {
    if (list.isPending || only) return <TableRowsSkeleton rows={3} />;
    if (list.isError) return <EmptyState className="border-0" title={COPY.loadFailed} action={<Button variant="outline" onClick={() => void list.refetch()}>{COPY.retry}</Button>} />;
    if (client && spaces.length === 0) return <EmptyState className="border-0" title={COPY.emptyClient} description={COPY.emptyClientHint} />;
    if (!list.data.enabled) return <EmptyState className="border-0" title={COPY.off} description={COPY.offHint} />;
    if (spaces.length > 0) {
      if (found.length === 0) return <EmptyState variant="inline" title={COPY.noneFound} />;
      return (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {found.map((space) => <li key={space.key} className="flex"><SpaceTile space={space} /></li>)}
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
          <p className="mt-1 text-sm text-wt-text-muted">{client ? COPY.descriptionClient : COPY.description}</p></div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {spaces.length > MANY ? <SearchInput id="space-search" value={typed} onChange={setTyped} placeholder={COPY.find} aria-label={COPY.find} className="sm:w-56" /> : null}
            {spaces.length > 0 ? create : null}
          </div>
        </header>
        {body()}
      </section>
      {creating ? <CreateSpaceDialog choices={choices} onClose={() => setCreating(false)} /> : null}
    </DashboardPageShell>
  );
}
