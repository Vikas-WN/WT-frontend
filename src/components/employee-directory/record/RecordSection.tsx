import type { ReactNode } from "react";

/** One group of facts in a record: its name on the left, the facts on the right. Groups are parted by a hairline, not by boxes. */
export function RecordSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-3 border-t border-wt-border px-4 py-5 first:border-t-0 sm:px-6 lg:grid-cols-[11rem_minmax(0,1fr)]">
      <header>
        <h2 className="text-base font-semibold text-wt-text">{title}</h2>
        {description ? <p className="mt-0.5 text-xs text-wt-text-muted">{description}</p> : null}
      </header>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
