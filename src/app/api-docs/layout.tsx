import Link from "next/link";
import type { ReactNode } from "react";

/** Docs use a fixed light theme independent of dashboard dark mode. */
export default function ApiDocsLayout({ children }: { children: ReactNode }) {
  return (
    <div data-theme="light" className="api-docs-layout">
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
        <span className="font-semibold">Legacy API docs.</span>
        <span>Use the MkDocs documentation site instead.</span>
        <Link href="/documentation/api/endpoints.html" className="font-semibold underline underline-offset-2">
          Open documentation
        </Link>
      </div>
      {children}
    </div>
  );
}
