"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";

export function TicketTitle({ title, canWrite, busy, onSave }: { title: string; canWrite: boolean; busy: boolean; onSave: (title: string) => void }) {
  // The title while it is being changed; null when it is only shown.
  const [draft, setDraft] = useState<string | null>(null);

  if (draft === null) {
    return (
      <h3 className="text-xl font-semibold text-wt-text [overflow-wrap:anywhere]">
        {canWrite ? <button type="button" title={COPY.editTitle} onClick={() => setDraft(title)} className="-mx-2 w-full cursor-text rounded-lg px-2 py-1 text-left outline-none hover:bg-wt-surface-2 focus-visible:ring-2 focus-visible:ring-wt-brand">{title}</button> : title}
      </h3>
    );
  }
  const written = draft.trim();
  const save = () => {
    if (written && written !== title) onSave(written);
    setDraft(null);
  };
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => { event.preventDefault(); if (written) save(); }}>
      <Input
        autoFocus
        aria-label={COPY.title}
        value={draft}
        maxLength={TICKET_LIMITS.title}
        onChange={(event) => setDraft(event.target.value)}
        // Escape leaves the title as it was, and must not close the whole panel.
        onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); setDraft(null); } }}
        className="min-w-0 flex-1"
      />
      <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)}>{COPY.cancel}</Button>
      <Button type="submit" size="sm" variant="brand" disabled={!written || busy}>{COPY.save}</Button>
    </form>
  );
}
