import type { ReactNode } from "react";

/** The title of one Pulse section, with a line on what it is for and its buttons. */
export function SectionHeading({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-wt-text">{title}</h2>
        {description ? <p className="mt-0.5 max-w-[84ch] text-sm text-wt-text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
