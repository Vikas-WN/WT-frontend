import type { ReactNode } from "react";

import { LoginPreview } from "@/components/auth/LoginPreview";
import { WebTrakBrand } from "@/components/shared/WebTrakBrand";
import { WebTrakMark } from "@/components/shared/WebTrakMark";
import { LOGIN_COPY as COPY } from "@/constants/login";

/** What WebTrak is on one side, the one thing to do on the other. On a phone the brand is a band on top and the sign-in follows at once. */
export function LoginShell({ children }: { children: ReactNode }) {
  const copyright = COPY.copyright(new Date().getFullYear());
  return (
    <div className="grid min-h-dvh grid-rows-[auto_minmax(0,1fr)] bg-wt-surface-1 text-wt-text [padding-bottom:env(safe-area-inset-bottom)] lg:grid-cols-[minmax(0,11fr)_minmax(26rem,9fr)] lg:grid-rows-1 lg:p-3">
      <section className="wt-login-story relative isolate flex flex-col justify-between gap-6 overflow-hidden px-6 pb-14 text-white [padding-top:max(1.5rem,env(safe-area-inset-top))] sm:px-10 lg:gap-10 lg:rounded-3xl lg:p-12">
        <WebTrakMark className="pointer-events-none absolute -bottom-24 -right-24 -z-10 h-56 w-auto opacity-20 lg:-bottom-40 lg:-right-40 lg:h-[38rem] lg:opacity-15" />
        <WebTrakBrand variant="login" />
        <div className="space-y-3 lg:my-auto lg:space-y-10">
          <div className="space-y-3">
            <p className="max-w-lg text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-balance lg:text-5xl">{COPY.headline}</p>
            <p className="max-w-md text-base text-white/75 lg:text-lg">{COPY.tagline}</p>
          </div>
          <LoginPreview className="hidden lg:block [@media(max-height:740px)]:hidden" />
        </div>
        <p className="hidden text-sm text-white/70 lg:block">{copyright}</p>
      </section>
      {/* On a phone the sign-in lies over the band like a sheet. */}
      <main className="relative -mt-6 flex flex-col rounded-t-3xl bg-wt-surface-1 px-6 py-10 sm:px-10 lg:mt-0 lg:rounded-none">
        <div className="mx-auto w-full max-w-sm lg:my-auto">{children}</div>
        <p className="mt-auto pt-10 text-center text-xs text-wt-text-muted lg:hidden">{copyright}</p>
      </main>
    </div>
  );
}
