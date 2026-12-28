"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AccessRestricted } from "@/components/auth/AccessRestricted";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { AppAccessPanel } from "@/components/dashboard/apps/AppAccessPanel";
import { AppDetailHeader } from "@/components/dashboard/apps/AppDetailHeader";
import { AppFormDialog, type AppFormValue } from "@/components/dashboard/apps/AppFormDialog";
import { AppRolesPanel } from "@/components/dashboard/apps/AppRolesPanel";
import { appCreator, appRolesText, KeyPrefix } from "@/components/dashboard/apps/AppBadges";
import { RevealSecretDialog } from "@/components/dashboard/apps/RevealSecretDialog";
import { RevokeAppDialog } from "@/components/dashboard/apps/RevokeAppDialog";
import { KeySharesPanel } from "@/components/dashboard/apps/share/KeySharesPanel";
import { ShareKeyDialog } from "@/components/dashboard/apps/share/ShareKeyDialog";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { ProfileHeaderSkeleton, TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { APP_TABS, APPS_COPY as COPY, type AppTab } from "@/constants/apps";
import { useAuth } from "@/context/AuthContext";
import { useApp, useRevokeApp, useRotateApp, useUpdateApp } from "@/hooks/apps/useApps";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { formatApiDateDisplay } from "@/utils/apiDate";

export function AppDetailPageClient({ appId }: { appId: number }) {
  const router = useRouter();
  const { user, status: authStatus } = useAuth();
  const roles = user?.roles ?? [];
  const canView = roles.includes("ROLE_ADMIN");

  const { data: app, isLoading, refetch } = useApp(canView ? appId : null);
  const updateApp = useUpdateApp(appId);
  const revokeApp = useRevokeApp();
  const rotateApp = useRotateApp();

  const [tab, setTab] = useState<AppTab>("details");
  const [editOpen, setEditOpen] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [rotateOpen, setRotateOpen] = useState(false);
  const [revealKey, setRevealKey] = useState("");
  // UI-only: whether the share dialog is open.
  const [shareOpen, setShareOpen] = useState(false);

  if (authStatus !== "loading" && !canView) return <AccessRestricted message={COPY.adminsOnly} />;

  if (!app) {
    // Before the sign-in is known the question hasn't been asked yet, which is loading too.
    const loading = isLoading || authStatus === "loading";
    return (
      <DashboardPageShell>
        {loading ? <div className="space-y-4" aria-busy="true"><ProfileHeaderSkeleton /><TableRowsSkeleton rows={4} columns={2} /></div> : <LoadFailed what="this app" onRetry={() => void refetch()} />}
      </DashboardPageShell>
    );
  }

  const handleEditSubmit = async (value: AppFormValue) => {
    try {
      await updateApp.mutateAsync({
        name: value.name,
        description: value.description || null,
        expires_at: value.expiresAt
          ? new Date(`${value.expiresAt}T23:59:59`).toISOString()
          : null,
      });
      setEditOpen(false);
      showSuccessToast("App updated");
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : "Failed to update app");
    }
  };

  const handleRotate = async () => {
    try {
      const result = await rotateApp.mutateAsync(app.id);
      setRotateOpen(false);
      setRevealKey(result.full_key);
      showSuccessToast(`Rotated ${app.name}`);
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : "Failed to rotate key");
    }
  };

  const handleRevoke = async () => {
    try {
      await revokeApp.mutateAsync(app.id);
      setRevokeOpen(false);
      showSuccessToast(`Revoked ${app.name}`);
      router.push("/dashboard/apps");
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : "Failed to revoke app");
    }
  };

  return (
    <DashboardPageShell className="wt-detail-page">
      <AppDetailHeader app={app} rotating={rotateApp.isPending} onEdit={() => setEditOpen(true)} onShare={() => setShareOpen(true)} onRotate={() => setRotateOpen(true)} onRevoke={() => setRevokeOpen(true)} />
      <PageTabs aria-label={app.name} items={APP_TABS} value={tab} onValueChange={(next) => setTab(next as AppTab)} />
      <div className="max-w-4xl">
        {tab === "details" ? (
          <DetailList
            columns={3}
            items={[
              { label: "Key", value: <KeyPrefix app={app} /> },
              { label: "Roles", value: appRolesText(app) || COPY.none },
              { label: "Expires", value: formatApiDateDisplay(app.expires_at) },
              { label: "Last used", value: formatApiDateDisplay(app.last_used_at) },
              { label: "Created", value: formatApiDateDisplay(app.created_at) },
              { label: "Created by", value: appCreator(app) },
            ]}
          />
        ) : null}
        {tab === "roles" ? <AppRolesPanel app={app} /> : null}
        {tab === "access" ? <AppAccessPanel app={app} /> : null}
        {tab === "sharing" ? <KeySharesPanel appId={app.id} /> : null}
      </div>

      <AppFormDialog
        open={editOpen}
        mode="edit"
        initial={app}
        loading={updateApp.isPending}
        showRoles={false}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
      />

      <RevealSecretDialog
        open={revealKey.length > 0}
        fullKey={revealKey}
        onClose={() => setRevealKey("")}
        onShare={() => {
          setRevealKey("");
          setShareOpen(true);
        }}
      />

      {shareOpen ? <ShareKeyDialog app={app} onClose={() => setShareOpen(false)} /> : null}

      <ConfirmDialog
        open={rotateOpen}
        title={COPY.rotateTitle(app.name)}
        description={COPY.rotateText}
        confirmLabel={COPY.rotateConfirm}
        loading={rotateApp.isPending}
        onConfirm={() => void handleRotate()}
        onCancel={() => setRotateOpen(false)}
      />

      <RevokeAppDialog
        open={revokeOpen}
        appName={app.name}
        loading={revokeApp.isPending}
        onClose={() => setRevokeOpen(false)}
        onConfirm={handleRevoke}
      />
    </DashboardPageShell>
  );
}
