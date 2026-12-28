import type { ReactNode } from "react";

import { WebTrakBrand } from "@/components/shared/WebTrakBrand";

/** The page around the emailed survey: the brand, one calm column and nothing to navigate to. */
export function PublicSurveyShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-wt-bg text-wt-text">
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-8 sm:px-6">
        <header><WebTrakBrand variant="login" asLink={false} /></header>
        <main className="flex-1 py-8">{children}</main>
        <footer className="text-center text-xs text-wt-text-muted">© {new Date().getFullYear()} WebTrak</footer>
      </div>
    </div>
  );
}

/** One message in place of the survey. */
export function PublicSurveyMessage({ title, message, action, isError = false }: { title: string; message: string; action?: ReactNode; isError?: boolean }) {
  return (
    <div role={isError ? "alert" : "status"} className="wt-content-panel px-6 py-10 text-center">
      <h1 className="text-xl font-semibold text-wt-text">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-wt-text-muted">{message}</p>
      {action ? <div className="mt-6 flex justify-center gap-2">{action}</div> : null}
    </div>
  );
}
