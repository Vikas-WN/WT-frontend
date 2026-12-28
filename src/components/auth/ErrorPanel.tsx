"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { flush, reportClientError } from "@/lib/telemetry/client";

/** What a page's error boundary shows: what happened, and the next step. It also reports the error. */
export function ErrorPanel({ error, reset, title, description, context }: {
  error: Error & { digest?: string };
  reset: () => void;
  title: string;
  description: string;
  /** Names the boundary in the console. */
  context: string;
}) {
  // Reporting reaches outside React, once per error.
  useEffect(() => {
    reportClientError("react", error);
    flush();
    console.error(`[${context}]`, error);
  }, [context, error]);

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-20">
      <h1 className="text-2xl font-semibold tracking-[-0.015em] text-wt-text">{title}</h1>
      <p className="mt-1.5 text-sm text-wt-text-muted">{description}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" onClick={() => window.location.reload()}>Reload the page</Button>
      </div>
      {error.digest ? <p className="mt-5 text-xs text-wt-text-muted">Reference for IT: <code className="font-mono">{error.digest}</code></p> : null}
    </main>
  );
}
