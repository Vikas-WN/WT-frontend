import { Check, Circle } from "lucide-react";

/** What is filled in and what is not. */
export function ReadinessList({ items }: { items: ReadonlyArray<{ label: string; done: boolean; detail?: string }> }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {items.map(({ label, done, detail }) => (
        <li key={label} className="flex items-center gap-2">
          {done ? <Check role="img" aria-label="Done" className="size-4 shrink-0 text-wt-success" /> : <Circle role="img" aria-label="To do" className="size-4 shrink-0 text-wt-text-faint" />}
          <span className={done ? "text-wt-text-muted" : "text-wt-text"}>{label}</span>
          {detail ? <span className="ml-auto text-xs tabular-nums text-wt-text-muted">{detail}</span> : null}
        </li>
      ))}
    </ul>
  );
}
