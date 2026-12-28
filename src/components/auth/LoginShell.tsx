import type { ReactNode } from "react";

import { WebTrakBrand } from "@/components/shared/WebTrakBrand";
import { LOGIN_COPY as COPY } from "@/constants/login";

/** The brand on one side and the one thing to do on the other; on a phone the brand is a slim band on top. */
export function LoginShell({ children }: { children: ReactNode }) {
  const copyright = COPY.copyright(new Date().getFullYear());
  return (
    <div className="grid min-h-dvh grid-rows-[auto_minmax(0,1fr)] bg-wt-page-bg text-wt-text [padding-bottom:env(safe-area-inset-bottom)] [padding-top:env(safe-area-inset-top)] lg:grid-cols-[minmax(20rem,2fr)_3fr] lg:grid-rows-1">
      <section className="wt-login-story flex flex-col justify-between gap-6 border-wt-border bg-wt-navy px-6 py-5 text-white sm:px-10 lg:p-12 lg:dark:border-r dark:bg-wt-surface-1">
        <WebTrakBrand variant="login" />
        <p className="hidden max-w-xs text-xl font-medium text-balance lg:block">{COPY.tagline}</p>
        <p className="hidden text-sm text-white/70 lg:block">{copyright}</p>
      </section>
      <main className="flex flex-col px-6 py-10 sm:px-10">
        <div className="m-auto w-full max-w-sm">{children}</div>
        <p className="text-center text-xs text-wt-text-muted lg:hidden">{copyright}</p>
      </main>
    </div>
  );
}
