"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { QUICK_CREATE_ACTIONS, SHELL_COPY } from "@/constants/shell";

/** "New": starts the tasks people do most, from any page. Every entry opens the page that already owns the task. */
export function QuickCreateMenu({ userRoles, enabled }: { userRoles: readonly string[]; enabled: boolean }) {
  const router = useRouter();
  if (!enabled) return null;
  const actions = QUICK_CREATE_ACTIONS.filter((action) => !action.roles || action.roles.some((role) => userRoles.includes(role)));
  return (
    <Menu>
      <MenuTrigger render={<Button aria-label={SHELL_COPY.createLabel} className="mr-2 h-9 rounded-xl max-sm:hidden pointer-coarse:h-11" />}>
        <Plus data-icon="inline-start" aria-hidden />
        {SHELL_COPY.create}
      </MenuTrigger>
      <MenuContent className="w-60">
        {actions.map(({ id, label, hint, href, icon: Icon }) => (
          <MenuItem key={id} onClick={() => router.push(href)}>
            <Icon aria-hidden />
            <span className="min-w-0">
              <span className="block font-medium">{label}</span>
              <span className="block text-xs text-wt-text-muted">{hint}</span>
            </span>
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
