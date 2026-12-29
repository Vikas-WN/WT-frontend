import type { ReactNode } from "react";

/** A name over a control that brings its own label for screen readers. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <p aria-hidden className="text-sm font-medium text-wt-text">{label}</p>
      {children}
    </div>
  );
}
