"use client";

import { useState } from "react";
import Link from "next/link";
import { CodeXml, Plus } from "lucide-react";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { AppFormDialog, type AppFormValue } from "@/components/dashboard/apps/AppFormDialog";
import { AppsTable } from "@/components/dashboard/apps/AppsTable";
import { RevealSecretDialog } from "@/components/dashboard/apps/RevealSecretDialog";
import { RevokeAppDialog } from "@/components/dashboard/apps/RevokeAppDialog";
import { ShareKeyDialog } from "@/components/dashboard/apps/share/ShareKeyDialog";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ListPagination } from "@/components/dashboard/ui/ListPagination";
import { ListToolbar } from "@/components/dashboard/ui/ListToolbar";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { APPS_COPY as COPY } from "@/constants/apps";
import { PORTAL_LINK_COPY } from "@/constants/developerPortal/copy";
import { dashboardHref } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { useAppsList, useCreateApp, useRevokeApp, useRotateApp } from "@/hooks/apps/useApps";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import type { AppKeyCreatedResponse, AppKeyResponse } from "@/types/apiKey";

const PAGE_SIZE = 20;

export function AppsPageClient() {
  const { user, status: authStatus } = useAuth();
  const roles = user?.roles ?? [];
  const canView = roles.includes("ROLE_ADMIN");
  const queriesEnabled = authStatus === "authenticated" && canView;

  const [search, setSearch] = useState("");
  const debounced = useSearchTerm(search);
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, isFetching, refetch } = useAppsList(
    debounced.trim(),
    page,
    PAGE_SIZE,
    queriesEnabled,
  );

  const createApp = useCreateApp();
  const rotateApp = useRotateApp();
  const revokeApp = useRevokeApp();

  const [createOpen, setCreateOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<AppKeyResponse | null>(null);
  // The app whose new key is on screen, and the app being shared.
  const [revealed, setRevealed] = useState<AppKeyCreatedResponse | null>(null);
  const [shareTarget, setShareTarget] = useState<AppKeyResponse | null>(null);

  const rows = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);

  const handleCreate = async (value: AppFormValue) => {
    try {
      const result = await createApp.mutateAsync({
        name: value.name,
        description: value.description || null,
        expires_at: value.expiresAt
          ? new Date(`${value.expiresAt}T23:59:59`).toISOString()
          : null,
        roles: value.roles,
      });
      setCreateOpen(false);
      setRevealed(result);
      showSuccessToast("App created");
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : "Failed to create app");
    }
  };

  const handleRotate = async (app: AppKeyResponse) => {
    try {
      const result = await rotateApp.mutateAsync(app.id);
      setRevealed(result);
      showSuccessToast(`Rotated ${app.name}`);
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : "Failed to rotate key");
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    try {
      await revokeApp.mutateAsync(revokeTarget.id);
      showSuccessToast(`Revoked ${revokeTarget.name}`);
      setRevokeTarget(null);
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : "Failed to revoke app");
    }
  };

  if (authStatus !== "loading" && !canView) return <AccessRestricted message={COPY.adminsOnly} />;

  const searching = debounced.trim().length > 0;
  return (
    <DashboardPageShell className="wt-detail-page">
      <PageHero
        title={COPY.title}
        description={COPY.description}
        action={
          <>
            <Button variant="outline" nativeButton={false} render={<Link href={dashboardHref("developers")} aria-label={PORTAL_LINK_COPY.aria} />}><CodeXml aria-hidden />{PORTAL_LINK_COPY.label}</Button>
            <Button onClick={() => setCreateOpen(true)}><Plus aria-hidden />{COPY.create}</Button>
          </>
        }
      />
      <section aria-label={COPY.title} className="wt-list-workspace">
        <ListToolbar
          search={<SearchInput id="apps-search" value={search} onChange={(value) => { setPage(1); setSearch(value); }} placeholder={COPY.search} aria-label={COPY.searchLabel} />}
          count={data ? COPY.count(total) : null}
          actions={<RefreshIconButton onClick={() => void refetch()} loading={isLoading || isFetching} />}
        />
        <div className="wt-list-content">
          {isLoading && rows.length === 0 ? <TableRowsSkeleton rows={6} columns={6} /> : null}
          {isError && rows.length === 0 ? <LoadFailed what="the apps" onRetry={() => void refetch()} /> : null}
          {data && rows.length === 0 ? (
            <EmptyState
              title={searching ? COPY.noMatch : COPY.empty}
              description={searching ? undefined : COPY.emptyHint}
              action={searching ? <Button variant="outline" onClick={() => { setPage(1); setSearch(""); }}>{COPY.clear}</Button> : undefined}
            />
          ) : null}
          {rows.length > 0 ? (
            <>
              <AppsTable apps={rows} rotating={rotateApp.isPending} onShare={setShareTarget} onRotate={(app) => void handleRotate(app)} onRevoke={setRevokeTarget} />
              <div className="wt-data-pagination wt-flush">
                <ListPagination page={page - 1} totalPages={totalPages} totalItems={total} pageSize={PAGE_SIZE} onPageChange={(next) => setPage(next + 1)} />
              </div>
            </>
          ) : null}
        </div>
      </section>

      <AppFormDialog
        open={createOpen}
        mode="create"
        loading={createApp.isPending}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <RevealSecretDialog
        open={revealed !== null}
        fullKey={revealed?.full_key ?? ""}
        onClose={() => setRevealed(null)}
        onShare={() => {
          setShareTarget(revealed);
          setRevealed(null);
        }}
      />

      {shareTarget ? <ShareKeyDialog app={shareTarget} onClose={() => setShareTarget(null)} /> : null}

      <RevokeAppDialog
        open={revokeTarget !== null}
        appName={revokeTarget?.name ?? ""}
        loading={revokeApp.isPending}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleRevoke}
      />
    </DashboardPageShell>
  );
}
