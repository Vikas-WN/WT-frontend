"use client";

import { useEffect, type CSSProperties } from "react";

import { flush, reportClientError } from "@/lib/telemetry/client";

const CHUNK_ERRORS = ["Loading chunk", "ChunkLoadError", "Failed to fetch dynamically imported module"];

/*
 * This replaces the root layout, so neither the stylesheet nor the fonts are certain to be there. Everything is inline,
 * in system colours that follow the device's light or dark setting.
 */
const BODY: CSSProperties = { colorScheme: "light dark", margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", padding: "1.5rem", boxSizing: "border-box", fontFamily: "'Avenir Next', 'Avenir Next LT Pro', Inter, system-ui, sans-serif", background: "Canvas", color: "CanvasText" };
const BUTTON: CSSProperties = { minHeight: "2.25rem", padding: "0 0.875rem", borderRadius: "6px", border: "1px solid GrayText", font: "inherit", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer", background: "Canvas", color: "CanvasText" };
const MAIN_BUTTON: CSSProperties = { ...BUTTON, border: "1px solid CanvasText", background: "CanvasText", color: "Canvas" };

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // Reporting reaches outside React, once per error.
  useEffect(() => {
    reportClientError("react", error);
    flush();
    console.error("[Global Error Boundary]", error);
  }, [error]);

  const updated = CHUNK_ERRORS.some((text) => error.message?.includes(text));

  return (
    <html lang="en">
      <body style={BODY}>
        <main style={{ width: "100%", maxWidth: "26rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.375rem", fontWeight: 600 }}>{updated ? "WebTrak was updated" : "WebTrak stopped working"}</h1>
          <p style={{ margin: "0.375rem 0 1.25rem", fontSize: "0.875rem", lineHeight: 1.5 }}>
            {updated ? "Reload the page to use the new version." : "Something went wrong on this page. Reload it to go on."}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <button type="button" style={MAIN_BUTTON} onClick={() => window.location.reload()}>Reload the page</button>
            <button type="button" style={BUTTON} onClick={reset}>Try again</button>
          </div>
        </main>
      </body>
    </html>
  );
}
