"use client";

import { ChevronsUpDown } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { SpaceLogo } from "@/components/dashboard/spaces/SpaceLogo";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { CLIENT_SHELL_COPY as COPY } from "@/constants/clientShell";
import { DASHBOARD_ROUTES, spaceHref } from "@/constants/routes";
import { useSpaceList } from "@/hooks/spaces/useSpaces";

const Divider = () => <span aria-hidden className="h-6 w-px shrink-0 bg-wt-border" />;

/** The space someone is in. With several, a menu to go to another one. */
export function ClientSpaceSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const spaces = useSpaceList().data?.spaces ?? [];
  const here = spaces.find((space) => pathname.startsWith(spaceHref(space.key)));
  const only = spaces.length === 1 ? spaces[0] : undefined;

  if (only) {
    return (
      <><Divider />
      <Link href={spaceHref(only.key)} className="flex min-h-9 min-w-0 items-center gap-2 rounded-lg px-2 text-sm font-medium text-wt-text outline-none hover:bg-wt-surface-3 focus-visible:ring-2 focus-visible:ring-wt-brand">
        <SpaceLogo space={only} size="sm" /> <span className="truncate">{only.name}</span>
      </Link></>
    );
  }
  if (spaces.length === 0) return null;
  return (
    <><Divider />
    <Menu>
      <MenuTrigger render={<Button variant="ghost" className="min-w-0 max-w-64" aria-label={COPY.pick(here?.name ?? COPY.spaces)} />}>
        {here ? <SpaceLogo space={here} size="sm" /> : null}
        <span className="truncate">{here?.name ?? COPY.spaces}</span>
        <ChevronsUpDown aria-hidden />
      </MenuTrigger>
      <MenuContent>
        {spaces.map((space) => (
          <MenuItem key={space.key} onClick={() => router.push(spaceHref(space.key))}><SpaceLogo space={space} size="sm" /> {space.name}</MenuItem>
        ))}
        <MenuItem onClick={() => router.push(DASHBOARD_ROUTES.spaces)}>{COPY.spaces}</MenuItem>
      </MenuContent>
    </Menu></>
  );
}
