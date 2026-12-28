"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TICKET_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";

export function TicketTitle({ title, canWrite, busy, onSave }: { title: string; canWrite: boolean; busy: boolean; onSave: (title: string) => void }) {
  // The title while it is being changed; null when it is only shown.
  const [draft, setDraft] = useState<string | null>(null);

  if (draft === null) {
    return (
      <div className="flex items-start gap-1">
        <h3 className="min-w-0 text-xl font-semibold text-wt-text [overflow-wrap:anywhere]">{title}</h3>
        {canWrite ? <Button variant="ghost" size="icon-sm" aria-label={COPY.editTitle} onClick={() => setDraft(title)}><Pencil aria-hidden /></Button> : null}
      </div>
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
