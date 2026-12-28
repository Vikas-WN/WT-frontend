"use client";

import type { Celebration } from "@/utils/home/celebrations";
import { HOME_CELEBRATIONS_COPY as COPY, HOME_REACTION_EMOJIS } from "@/constants/homeCards";
import { useReactToCelebration } from "@/hooks/celebrations/useCelebrations";
import { cn } from "@/lib/utils";

/** One tap congratulates; the same tap again takes it back. */
export function CelebrationReactions({ entry }: { entry: Celebration }) {
  const react = useReactToCelebration();
  return (
    <div className="flex items-center gap-1">
      {HOME_REACTION_EMOJIS.map((emoji) => {
        const count = entry.reactions.find((reaction) => reaction.emoji === emoji)?.count ?? 0;
        const mine = entry.my_reaction === emoji;
        return (
          <button
            key={emoji}
            type="button"
            disabled={react.isPending}
            aria-pressed={mine}
            aria-label={COPY.react(emoji, entry.name, count)}
            onClick={() => react.mutate({ celebrant_user_id: entry.user_id, kind: entry.kind, occurrence_year: entry.occurrence_year, emoji })}
            className={cn(
              "inline-flex h-[var(--wt-control-sm)] min-w-[var(--wt-control-sm)] cursor-pointer items-center justify-center gap-1 rounded-md border px-1 text-xs",
              mine ? "border-wt-brand bg-wt-brand-soft text-wt-brand" : "border-transparent text-wt-text-muted hover:bg-wt-surface-3"
            )}
          >
            <span aria-hidden>{emoji}</span>
            {count > 0 ? <span className="tabular-nums">{count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
