"use client";

import { useSearchParams } from "next/navigation";

import { ClientPanel } from "@/components/dashboard/clients/ClientPanel";
import { ClientsTable } from "@/components/dashboard/clients/ClientsTable";
import { ClientPeopleView } from "@/components/dashboard/clients/people/ClientPeopleView";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { WkBusinessSyncStatusBar } from "@/components/dashboard/wk-business/WkBusinessSyncStatusBar";
import { Button } from "@/components/ui/button";
import { CLIENT_PEOPLE_COPY, CLIENT_PEOPLE_VIEW, CLIENTS_VIEWS } from "@/constants/clientPeople";
import { CLIENTS_COPY as COPY } from "@/constants/clients";
import { useAuth } from "@/context/AuthContext";
import { useClientList, type ClientStatusFilter } from "@/hooks/clients/useClientList";
import { replaceUrlParam } from "@/utils/urlParam";

function ClientsWorkspace() {
  const list = useClientList(true);
  const { query, clients, summary, status } = list;
  // The open client lives in the address, so a link or the command menu can open it.
  const clientId = useSearchParams().get("client")?.trim() ?? "";
  const figure = (id: ClientStatusFilter, label: string, value: number) => ({ id, label, value, selected: status === id, onSelect: () => list.setStatus(status === id ? "all" : id) });

  const body = query.isLoading ? (
    <div role="status" aria-label={COPY.loading}><TableRowsSkeleton rows={8} columns={5} /></div>
  ) : query.isError ? (
    <EmptyState title={COPY.loadFailed} description={COPY.loadFailedHint} action={<Button type="button" variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>} />
  ) : clients.length ? (
    <>
      <ClientsTable clients={clients} onOpen={(id) => replaceUrlParam("client", id)} />
      <div className="wt-data-pagination"><ListPagination {...list.pager} /></div>
    </>
  ) : list.filtered ? (
    <EmptyState title={COPY.noMatch} description={COPY.noMatchHint} action={<Button type="button" variant="outline" onClick={list.clear}>{COPY.clear}</Button>} />
  ) : (
    <EmptyState title={COPY.empty} description={COPY.emptyHint} />
  );

  return (
    <>
      <WkBusinessSyncStatusBar canSync onSynced={() => void query.refetch()} />
      {query.isLoading || summary ? (
        <SummaryStrip
          label={COPY.figures}
          loading={query.isLoading}
          items={[
            figure("all", COPY.all, summary?.total ?? 0),
            figure("active", COPY.active, summary?.active ?? 0),
            figure("inactive", COPY.inactive, summary?.inactive ?? 0),
            { id: "projects", label: COPY.withProjects, value: summary?.withProjects ?? 0 },
          ]}
        />
      ) : null}
      <section aria-label={COPY.list} className="wt-list-workspace">
        <ListToolbar
          search={<SearchInput id="clients-search" value={list.search} onChange={list.setSearch} placeholder={COPY.search} aria-label={COPY.search} />}
          count={query.data ? COPY.count(list.total) : undefined}
          actions={<RefreshIconButton onClick={() => void query.refetch()} loading={query.isFetching} label={COPY.refresh} />}
        />
        {body}
      </section>
      <ClientPanel id={clientId} clients={clients} listLoading={query.isLoading} onClose={() => replaceUrlParam("client", null)} />
    </>
  );
}

/** The view lives in the address, so other pages can lead to the people. */
function ClientsViews() {
  const people = useSearchParams().get("view") === CLIENT_PEOPLE_VIEW;
  return (
    <>
      <PageTabs aria-label={CLIENT_PEOPLE_COPY.views} value={people ? CLIENT_PEOPLE_VIEW : CLIENTS_VIEWS[0].value} onValueChange={(view) => replaceUrlParam("view", view === CLIENT_PEOPLE_VIEW ? view : null)} items={CLIENTS_VIEWS} />
      {people ? <ClientPeopleView /> : <ClientsWorkspace />}
    </>
  );
}

/** Client accounts: who owns them, which projects they are linked to, and which of their people have access. For HR and Admin. */
export function ClientsPageClient() {
  const { user, status } = useAuth();
  const roles: readonly string[] = user?.roles ?? [];
  const canView = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  return (
    <DashboardPageShell>
      <div className="min-w-0 space-y-4">
        <PageHero title={COPY.title} description={COPY.description} />
        {status === "authenticated" && canView ? <ClientsViews /> : status === "loading" ? null : <EmptyState title={COPY.deniedTitle} description={COPY.denied} />}
      </div>
    </DashboardPageShell>
  );
}
