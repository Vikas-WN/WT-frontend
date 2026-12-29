"use client";

import type { ReactNode } from "react";
import { ClientChrome } from "@/components/dashboard/client/ClientChrome";
import { DashboardNavProvider } from "@/components/dashboard/DashboardNavContext";
import { DashboardChrome } from "@/components/dashboard/DashboardChrome";
import { CommandPaletteProvider } from "@/components/dashboard/CommandPalette";
import { KeyboardShortcutsProvider } from "@/components/dashboard/KeyboardShortcuts";
import { useAuth } from "@/context/AuthContext";
import { UserPreferencesProvider } from "@/context/UserPreferencesContext";
import { isClientAccount } from "@/utils/clientAccount";

export default function GuideRouteLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (isClientAccount(user?.roles)) return <UserPreferencesProvider><ClientChrome>{children}</ClientChrome></UserPreferencesProvider>;
  return (
    <DashboardNavProvider>
      <UserPreferencesProvider>
        <CommandPaletteProvider>
          <KeyboardShortcutsProvider>
            <DashboardChrome>{children}</DashboardChrome>
          </KeyboardShortcutsProvider>
        </CommandPaletteProvider>
      </UserPreferencesProvider>
    </DashboardNavProvider>
  );
}
