import type { ReactNode } from "react";

/** One numbered step of an import. Later steps say what they wait for instead of hiding. */
export function ImportStep({ number, title, actions, children }: { number: number; title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={`Step ${number}: ${title}`} className="border-t border-wt-border px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-wt-text"><span className="tabular-nums text-wt-text-muted">{number}.</span> {title}</h3>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}
