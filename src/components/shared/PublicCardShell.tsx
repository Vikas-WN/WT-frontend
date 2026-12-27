"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WebTrakBrand } from "@/components/shared/WebTrakBrand";
import { cn } from "@/lib/utils";
import { applyResolvedTheme, resolveThemePreference } from "@/utils/dashboard/theme";

/** A page opened from an email, without signing in: the brand, one card, and its own query client. */
export function PublicCardShell({ children, className }: { children: React.ReactNode; className?: string }) {
  // One client for the life of the page.
  const [client] = useState(() => new QueryClient());

  // Follow the device's light/dark setting: there's no signed-in preference to read on a public page.
  useEffect(() => {
    applyResolvedTheme(resolveThemePreference("system"));
  }, []);

  return (
    <QueryClientProvider client={client}>
      <main className="grid min-h-dvh place-items-center bg-wt-page-bg px-4 py-10">
        <div className={cn("w-full max-w-md", className)}>
          <div className="mb-6 flex justify-center">
            <WebTrakBrand variant="header" />
          </div>
          <div className="overflow-hidden rounded-3xl border border-wt-border bg-wt-surface-1 shadow-[var(--wt-shadow-lg)]">{children}</div>
        </div>
      </main>
    </QueryClientProvider>
  );
}
