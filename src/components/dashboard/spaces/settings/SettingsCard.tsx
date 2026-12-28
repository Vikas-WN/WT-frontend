import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { SPACE_SETTINGS_COPY as COPY } from "@/constants/spaces";

export function SettingsCard({ title, hint, children, onSave, disabled }: { title: string; hint: string; children: ReactNode; onSave?: () => void; disabled?: boolean }) {
  return (
    <section aria-label={title} className="rounded-xl border border-wt-border bg-wt-surface-1">
      <header className="border-b border-wt-border px-4 py-3">
        <h3 className="font-semibold text-wt-text">{title}</h3>
        <p className="text-sm text-wt-text-muted">{hint}</p>
      </header>
      <div className="space-y-4 p-4">{children}</div>
      {onSave ? <footer className="border-t border-wt-border px-4 py-3"><Button variant="brand" disabled={disabled} onClick={onSave}>{COPY.save}</Button></footer> : null}
    </section>
  );
}
