"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { QUICK_ADD_COPY as COPY, TICKET_LIMITS } from "@/constants/spaces";
import { useCreateTicket } from "@/hooks/spaces/useTickets";
import { cn } from "@/lib/utils";
import type { Space } from "@/types/space";
import { quickTicket } from "@/utils/spaces";

const FIELD_CLASS = "min-h-9 w-full rounded-lg px-3 text-sm outline-none pointer-coarse:min-h-11";

/** A ticket from its title alone: type, Enter, and the next one. Everything else can be filled in later. */
export function QuickAdd({ space, status, sprint, label, className }: { space: Space; status?: number; sprint?: number | null; label: string; className?: string }) {
  const create = useCreateTicket(space.key);
  // The title being typed; null while there is only the button.
  const [title, setTitle] = useState<string | null>(null);
  const ticket = quickTicket(space, title?.trim() ?? "", { status, sprint });
  if (!ticket) return null;

  if (title === null) {
    return (
      <button type="button" aria-label={label} onClick={() => setTitle("")} className={cn(FIELD_CLASS, "flex items-center gap-2 text-wt-text-muted hover:bg-wt-surface-1 hover:text-wt-text dark:hover:bg-wt-surface-3 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-wt-brand", className)}>
        <Plus aria-hidden className="size-4" /> {COPY.open}
      </button>
    );
  }
  return (
    <form className={className} onSubmit={(event) => {
      event.preventDefault();
      if (ticket.title && !create.isPending) create.mutate(ticket, { onSuccess: () => setTitle("") });
    }}>
      <input
        autoFocus
        aria-label={COPY.label}
        placeholder={COPY.hint}
        value={title}
        readOnly={create.isPending}
        maxLength={TICKET_LIMITS.title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={() => { if (!title.trim()) setTitle(null); }}
        onKeyDown={(event) => { if (event.key === "Escape") setTitle(null); }}
        className={cn(FIELD_CLASS, "border border-wt-brand bg-wt-surface-1 text-wt-text placeholder:text-wt-text-muted", create.isPending && "opacity-60")}
      />
    </form>
  );
}
