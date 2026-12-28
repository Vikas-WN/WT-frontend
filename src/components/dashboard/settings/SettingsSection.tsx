import type { ReactNode } from "react";

import type { SettingsSectionId } from "@/constants/settingsNavigation";

/** One group of settings: a heading, then rows divided by hairlines. */
export function SettingsSection({ id, title, description, meta, children }: {
  id: SettingsSectionId;
  title: string;
  description?: string;
  /** A status or who may change it, on the right of the heading. */
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={`settings-${id}`} aria-labelledby={`settings-${id}-title`} className="overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 border-b border-wt-border px-4 py-3">
        <div className="min-w-0">
          <h2 id={`settings-${id}-title`} className="text-base font-semibold text-wt-text">{title}</h2>
          {description ? <p className="mt-0.5 max-w-[76ch] text-sm text-wt-text-muted">{description}</p> : null}
        </div>
        {meta ? <div className="shrink-0 text-xs text-wt-text-muted">{meta}</div> : null}
      </header>
      <div className="divide-y divide-wt-border">{children}</div>
    </section>
  );
}
