import type { ReactNode } from "react";

/** One part of the ticket's panel: its name, a button beside it, and what is in it. */
export function TicketSection({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <div className="mb-2 flex min-h-7 items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-wt-text">{title}</h4>
        {action}
      </div>
      {children}
    </section>
  );
}
