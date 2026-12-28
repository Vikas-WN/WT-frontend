import { Button } from "@/components/ui/button";
import { SETTINGS_COPY as COPY } from "@/constants/settings";

/** Follows the page while there is something to save, so the button is never at the far end of it. */
export function SettingsSaveBar({ dirty, saving, onSave, onDiscard }: { dirty: boolean; saving: boolean; onSave: () => void; onDiscard: () => void }) {
  if (!dirty) return <p role="status" className="sr-only">{COPY.upToDate}</p>;
  return (
    <div className="sticky bottom-3 z-[var(--wt-z-sticky)] flex flex-wrap items-center justify-between gap-3 rounded-xl border border-wt-border-md bg-wt-surface-raised px-4 py-2.5 shadow-md">
      <p role="status" className="text-sm text-wt-text">{COPY.unsaved}</p>
      <div className="flex items-center gap-2">
        <Button type="button" disabled={saving} onClick={onSave}>{saving ? COPY.saving : COPY.save}</Button>
        <Button type="button" variant="outline" disabled={saving} onClick={onDiscard}>{COPY.discard}</Button>
      </div>
    </div>
  );
}
