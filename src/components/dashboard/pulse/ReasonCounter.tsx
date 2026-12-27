import { cn } from "@/lib/utils";
import { MIN_ITEM_COMMENT, reasonLength } from "@/utils/pulseChecklist";

/** Live count under a rating's reason: how far to the 50-character minimum, then the usual length / 1000. */
export function ReasonCounter({ comment, max = 1000, optional = false }: { comment: string; max?: number; optional?: boolean }) {
  const length = reasonLength(comment);
  if (optional) return <span className="shrink-0 tabular-nums text-wt-text-faint">{comment.length}/{max} · optional</span>;
  const short = length < MIN_ITEM_COMMENT;
  return (
    <span className={cn("shrink-0 tabular-nums", short ? "text-amber-700 dark:text-amber-400" : "text-wt-text-faint")}>
      {short ? `${length}/${MIN_ITEM_COMMENT} min` : `${comment.length}/${max}`}
    </span>
  );
}

/** "12 more characters" while a reason is started but short; null when empty or long enough. */
export function shortReasonHint(comment: string): string | null {
  const length = reasonLength(comment);
  if (length === 0 || length >= MIN_ITEM_COMMENT) return null;
  const left = MIN_ITEM_COMMENT - length;
  return `${left} more character${left === 1 ? "" : "s"} to go (minimum ${MIN_ITEM_COMMENT}).`;
}
