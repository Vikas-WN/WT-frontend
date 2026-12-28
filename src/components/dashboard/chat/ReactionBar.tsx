import { cn } from "@/lib/utils";
import type { ChatReaction } from "@/types/chat";

/** The reactions on a message with their counts, yours marked. Pressing one adds or removes yours. */
export function ReactionBar({ reactions, onReact }: { reactions: ChatReaction[]; onReact: (emoji: string) => void }) {
  return (
    <div className="my-1 flex flex-wrap items-center gap-1">
      {reactions.map((reaction) => (
        <button
          key={reaction.emoji}
          type="button"
          onClick={() => onReact(reaction.emoji)}
          aria-pressed={reaction.mine}
          aria-label={`${reaction.emoji} ${reaction.count}`}
          className={cn(
            "flex min-h-6 items-center gap-1 rounded border px-1.5 text-xs pointer-coarse:min-h-8",
            reaction.mine ? "border-wt-brand bg-wt-brand-soft text-wt-brand" : "border-wt-border text-wt-text-muted hover:bg-wt-surface-2",
          )}
        >
          <span className="text-sm leading-none">{reaction.emoji}</span>
          <span className="font-medium tabular-nums">{reaction.count}</span>
        </button>
      ))}
    </div>
  );
}
