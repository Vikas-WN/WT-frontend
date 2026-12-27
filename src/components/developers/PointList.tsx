import { InlineText } from "@/components/developers/InlineText";
import { cn } from "@/lib/utils";

export function PointList({ points, ordered = false }: { points: readonly string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className={cn("max-w-[72ch] space-y-2 pl-5 text-sm leading-relaxed text-wt-text-muted marker:text-wt-text-faint", ordered ? "list-decimal" : "list-disc")}>
      {points.map((point) => (
        <li key={point} className="pl-1"><InlineText text={point} /></li>
      ))}
    </List>
  );
}
