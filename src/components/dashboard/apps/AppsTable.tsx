"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, RotateCw, Send, XCircle } from "lucide-react";

import { appCreator, appRolesText, AppStatus, KeyPrefix } from "@/components/dashboard/apps/AppBadges";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { APPS_COLUMNS, APPS_COPY as COPY } from "@/constants/apps";
import { SHARE_COPY } from "@/constants/keyShare";
import type { AppKeyResponse } from "@/types/apiKey";
import { formatApiDateDisplay } from "@/utils/apiDate";

interface AppsTableProps {
  apps: readonly AppKeyResponse[];
  rotating: boolean;
  onShare: (app: AppKeyResponse) => void;
  onRotate: (app: AppKeyResponse) => void;
  onRevoke: (app: AppKeyResponse) => void;
}

const appHref = (app: AppKeyResponse) => `/dashboard/apps/${app.id}`;

export function AppsTable({ apps, rotating, onShare, onRotate, onRevoke }: AppsTableProps) {
  const router = useRouter();
  return (
    <div className="wt-flush overflow-x-auto">
      <table aria-label={COPY.title} className="wt-stack-table w-full text-sm lg:min-w-[60rem]">
        <thead>
          <tr className="border-b border-wt-border">
            {APPS_COLUMNS.map((column) => <th key={column} scope="col" className="px-4 py-2 text-left">{column}</th>)}
            <th scope="col" className="px-4 py-2 text-right"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-wt-border">
          {apps.map((app) => (
            <tr key={app.id} className="transition-colors hover:bg-wt-surface-2">
              <td data-wide className="px-4 py-2.5 max-w-xs">
                <Link href={appHref(app)} className="font-medium text-wt-text hover:text-wt-brand hover:underline">{app.name}</Link>
                {app.description ? <span className="block truncate text-xs text-wt-text-muted">{app.description}</span> : null}
              </td>
              <td data-label={APPS_COLUMNS[1]} className="px-4 py-2.5 text-wt-text-muted"><KeyPrefix app={app} /></td>
              <td data-label={APPS_COLUMNS[2]} className="px-4 py-2.5 text-wt-text-muted" title={appRolesText(app)}>{appRolesText(app) || "—"}</td>
              <td data-label={APPS_COLUMNS[3]} className="px-4 py-2.5"><AppStatus app={app} /></td>
              <td data-label={APPS_COLUMNS[4]} className="px-4 py-2.5 text-wt-text-muted tabular-nums">{formatApiDateDisplay(app.last_used_at)}</td>
              <td data-label={APPS_COLUMNS[5]} className="px-4 py-2.5 text-wt-text-muted tabular-nums">{formatApiDateDisplay(app.created_at)}</td>
              <td data-label={APPS_COLUMNS[6]} className="px-4 py-2.5 text-wt-text-muted">{appCreator(app)}</td>
              <td data-wide className="px-4 py-2.5 lg:text-right">
                <div className="flex gap-1 lg:justify-end">
                  <Button variant="ghost" size="sm" disabled={!app.is_active} aria-label={`${SHARE_COPY.action}: ${app.name}`} onClick={() => onShare(app)}><Send aria-hidden />{SHARE_COPY.action}</Button>
                  <Menu>
                    <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={COPY.more(app.name)} />}><MoreHorizontal aria-hidden /></MenuTrigger>
                    <MenuContent>
                      <MenuItem onClick={() => router.push(appHref(app))}><Pencil aria-hidden />{COPY.edit}</MenuItem>
                      <MenuItem disabled={!app.is_active || rotating} onClick={() => onRotate(app)}><RotateCw aria-hidden />{COPY.rotate}</MenuItem>
                      <MenuSeparator />
                      <MenuItem danger disabled={!app.is_active} onClick={() => onRevoke(app)}><XCircle aria-hidden />{COPY.revoke}</MenuItem>
                    </MenuContent>
                  </Menu>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
