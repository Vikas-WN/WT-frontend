"use client";

import Link from "next/link";
import { ChevronLeft, Pencil, RotateCw, Send, XCircle } from "lucide-react";

import { AppStatus } from "@/components/dashboard/apps/AppBadges";
import { Button } from "@/components/ui/button";
import { APPS_COPY as COPY } from "@/constants/apps";
import { SHARE_COPY } from "@/constants/keyShare";
import { dashboardHref } from "@/constants/routes";
import type { AppKeyResponse } from "@/types/apiKey";

interface AppDetailHeaderProps {
  app: AppKeyResponse;
  rotating: boolean;
  onEdit: () => void;
  onShare: () => void;
  onRotate: () => void;
  onRevoke: () => void;
}

export function AppDetailHeader({ app, rotating, onEdit, onShare, onRotate, onRevoke }: AppDetailHeaderProps) {
  return (
    <header className="space-y-1.5">
      <Link href={dashboardHref("apps")} className="inline-flex min-h-6 items-center gap-1 text-sm text-wt-text-muted hover:text-wt-text"><ChevronLeft className="size-4" aria-hidden />{COPY.back}</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.015em] text-wt-text [overflow-wrap:anywhere]">{app.name}</h1>
            <AppStatus app={app} />
          </div>
          {app.description ? <p className="mt-0.5 max-w-[76ch] text-sm text-wt-text-muted">{app.description}</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={onShare} disabled={!app.is_active}><Send aria-hidden />{SHARE_COPY.action}</Button>
          <Button variant="outline" onClick={onEdit}><Pencil aria-hidden />{COPY.edit}</Button>
          <Button variant="outline" onClick={onRotate} disabled={!app.is_active || rotating}><RotateCw aria-hidden />{COPY.rotate}</Button>
          <Button variant="outline" className="text-wt-danger" onClick={onRevoke} disabled={!app.is_active}><XCircle aria-hidden />{COPY.revoke}</Button>
        </div>
      </div>
    </header>
  );
}
